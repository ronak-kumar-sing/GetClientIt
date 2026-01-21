const request = require('supertest');
const app = require('../../src/server');
const mongoose = require('mongoose');
const User = require('../../src/models/User');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.disconnect(); // Ensure clean state
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Auth Integration', () => {
    beforeEach(async () => {
        await User.deleteMany({});
    });

    // We can't easily test the real Google OAuth flow without a real browser/token.
    // However, we can test that the endpoint validation works.
    it('POST /api/auth/google should reject missing code', async () => {
        const res = await request(app)
            .post('/api/auth/google')
            .send({});
        expect(res.statusCode).toEqual(400);
    });
});
