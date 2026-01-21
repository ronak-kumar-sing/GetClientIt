// Setup file for Jest
jest.setTimeout(60000); // 60 seconds globally
process.env.JWT_SECRET = 'test_secret_for_integration_testing';
process.env.GOOGLE_MAPS_API_KEY = 'test_key'; // Avoid warnings
process.env.GEMINI_API_KEY = 'test_key';

