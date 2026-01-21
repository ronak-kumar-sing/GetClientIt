const googleMapsService = require('../../../src/services/googleMapsService');
const axios = require('axios');

jest.mock('axios');

describe('GoogleMapsService', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.GOOGLE_MAPS_API_KEY = 'test_api_key';
        googleMapsService.apiKey = 'test_api_key'; // Update instance mock
    });

    describe('searchBusinesses', () => {
        it('should return a list of detailed businesses', async () => {
            // Mock Text Search Response
            axios.get.mockResolvedValueOnce({
                data: {
                    status: 'OK',
                    results: [{ place_id: 'place123' }]
                }
            });

            // Mock Place Details Response
            axios.get.mockResolvedValueOnce({
                data: {
                    status: 'OK',
                    result: {
                        name: 'Test Business',
                        formatted_address: '123 Test St',
                        formatted_phone_number: '555-0100',
                        website: 'http://test.com',
                        rating: 4.5,
                        user_ratings_total: 10,
                        reviews: []
                    }
                }
            });

            const results = await googleMapsService.searchBusinesses('Test Location', 'Test Category', 1);

            expect(results).toHaveLength(1);
            expect(results[0].name).toBe('Test Business');
            expect(results[0].place_id).toBe('place123');
            expect(axios.get).toHaveBeenCalledTimes(2);
        });

        it('should handle API errors gracefully', async () => {
            axios.get.mockResolvedValueOnce({
                data: { status: 'REQUEST_DENIED', error_message: 'Invalid Key' }
            });

            await expect(googleMapsService.searchBusinesses('Loc', 'Cat')).rejects.toThrow(/Google Maps API Error/);
        });
    });
});
