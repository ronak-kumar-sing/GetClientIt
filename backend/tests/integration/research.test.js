const request = require('supertest');
const app = require('../../src/server');
const mongoose = require('mongoose');
const User = require('../../src/models/User');
const Search = require('../../src/models/Search');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const config = require('../../src/config/config');

// Mock Services
const googleMapsService = require('../../src/services/googleMapsService');
const geminiService = require('../../src/services/geminiService');
const googleSheetsService = require('../../src/services/googleSheetsService');

jest.mock('../../src/services/googleMapsService');
jest.mock('../../src/services/geminiService');
jest.mock('../../src/services/googleSheetsService');

let mongoServer;
let authToken;
let userId;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.disconnect();
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Research Integration', () => {
    beforeEach(async () => {
        await User.deleteMany({});
        await Search.deleteMany({});
        jest.clearAllMocks();

        // Create Test User
        const user = new User({
            googleId: '123',
            email: 'test@example.com',
            name: 'Test User',
            accessToken: 'mock_access_token'
        });
        await user.save();
        userId = user._id;

        // Generate Token
        authToken = jwt.sign({ id: user._id, email: user.email }, config.jwtSecret);
    });

    it('POST /api/research/start should complete full flow', async () => {
        // Mocks
        googleMapsService.searchBusinesses.mockResolvedValue([
            { name: 'Biz 1', place_id: 'p1' }
        ]);

        geminiService.analyzeBusiness.mockResolvedValue({
            category: 'Test',
            lead_quality_score: 8
        });

        googleSheetsService.createSheet.mockResolvedValue({
            spreadsheetUrl: 'http://sheet.url',
            spreadsheetId: 'sheet1'
        });

        googleSheetsService.appendLeads.mockResolvedValue(true);

        // Request
        const res = await request(app)
            .post('/api/research/start')
            .set('x-auth-token', authToken)
            .send({
                location: 'NYC',
                category: 'Pizza',
                limit: 5
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(res.body.sheetUrl).toBe('http://sheet.url');
        expect(res.body.totalFound).toBe(1);
        expect(res.body.qualityLeads).toBe(1);

        // Verify Search Record
        const search = await Search.findOne({ user: userId });
        expect(search).toBeTruthy();
        expect(search.status).toBe('completed');
        expect(search.sheetUrl).toBe('http://sheet.url');

        // Verify Service Calls
        expect(googleMapsService.searchBusinesses).toHaveBeenCalledWith('NYC', 'Pizza', 5);
        expect(geminiService.analyzeBusiness).toHaveBeenCalledTimes(1);
        expect(googleSheetsService.createSheet).toHaveBeenCalled();
        expect(googleSheetsService.appendLeads).toHaveBeenCalled();
    });

    it('should handle service errors gracefully', async () => {
        googleMapsService.searchBusinesses.mockRejectedValue(new Error('Maps Error'));

        const res = await request(app)
            .post('/api/research/start')
            .set('x-auth-token', authToken)
            .send({
                location: 'NYC',
                category: 'Pizza'
            });

        expect(res.statusCode).toEqual(500);
        expect(res.body.message).toBe('Research failed');

        // Check DB Status
        const search = await Search.findOne({ user: userId });
        expect(search.status).toBe('failed');
        expect(search.error).toBe('Maps Error');
    });
});
