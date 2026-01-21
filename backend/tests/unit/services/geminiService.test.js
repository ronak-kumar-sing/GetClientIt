const geminiService = require('../../../src/services/geminiService');
const { GoogleGenerativeAI } = require('@google/generative-ai');

jest.mock('@google/generative-ai');

describe('GeminiService', () => {
    let mockGenerateContent;
    let mockGetGenerativeModel;

    beforeEach(() => {
        process.env.GEMINI_API_KEY = 'test_key';
        jest.clearAllMocks();

        mockGenerateContent = jest.fn();
        mockGetGenerativeModel = jest.fn().mockReturnValue({
            generateContent: mockGenerateContent
        });

        GoogleGenerativeAI.mockImplementation(() => ({
            getGenerativeModel: mockGetGenerativeModel
        }));

        // Re-init service to ensure it uses the mock
        // We simulate the constructor behavior since it's a singleton instantiated on require
        geminiService.genAI = new GoogleGenerativeAI('key');
        geminiService.model = geminiService.genAI.getGenerativeModel({ model: "gemini-pro" });
    });

    it('should analyze business and return structured data', async () => {
        const mockResponseText = JSON.stringify({
            category: 'Test Cat',
            lead_quality_score: 8
        });

        mockGenerateContent.mockResolvedValue({
            response: {
                text: () => mockResponseText
            }
        });

        const result = await geminiService.analyzeBusiness({ name: 'Test Biz' });

        expect(result.category).toBe('Test Cat');
        expect(result.lead_quality_score).toBe(8);
    });

    it('should return default analysis on API failure', async () => {
        mockGenerateContent.mockRejectedValue(new Error('API Error'));

        const result = await geminiService.analyzeBusiness({ name: 'Test Biz' });

        expect(result.category).toBe('Unknown');
        expect(result.priority_level).toBe('Low');
    });

    it('should handle invalid JSON response', async () => {
        mockGenerateContent.mockResolvedValue({
            response: {
                text: () => "This is not JSON"
            }
        });

        const result = await geminiService.analyzeBusiness({ name: 'Test Biz' });

        expect(result.category).toBe('Unknown');
    });
});
