const axios = require('axios');

const GEOCODING_API_URL = 'https://maps.googleapis.com/maps/api/geocode/json'; // Not strictly needed if using Text Search, but good to have.
const PLACES_TEXT_SEARCH_URL = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
const PLACE_DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json';

class GoogleMapsService {
  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!this.apiKey) {
      console.warn('WARNING: GOOGLE_MAPS_API_KEY is not set.');
    }
  }

  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async searchBusinesses(location, category, limit = 10) {
    if (!this.apiKey) throw new Error('Google Maps API Key is missing');
    if (!location || !category) throw new Error('Location and category are required');

    const query = `${category} in ${location}`;
    let results = [];
    let nextPageToken = null;
    let attempts = 0;

    try {
      // 1. Text Search
      do {
        const params = {
          query,
          key: this.apiKey,
        };
        if (nextPageToken) {
          params.pagetoken = nextPageToken;
          await this.sleep(2000); // Wait strictly for next_page_token to become valid
        }

        const response = await this.makeRequestWithRetry(PLACES_TEXT_SEARCH_URL, params);
        
        if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
           throw new Error(`Google Maps API Error: ${response.data.status} - ${response.data.error_message || ''}`);
        }

        const places = response.data.results || [];
        results = results.concat(places);
        nextPageToken = response.data.next_page_token;

      } while (nextPageToken && results.length < limit);

      // Limit results
      const limitedResults = results.slice(0, limit);

      // 2. Get Details for each place
      const detailedResults = await Promise.all(
        limitedResults.map(place => this.getPlaceDetails(place.place_id))
      );

      return detailedResults.filter(r => r !== null); // Filter out failed details

    } catch (error) {
      console.error('Error in searchBusinesses:', error.message);
      throw error;
    }
  }

  async getPlaceDetails(placeId) {
    try {
      const params = {
        place_id: placeId,
        fields: 'name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,reviews',
        key: this.apiKey
      };

      const response = await this.makeRequestWithRetry(PLACE_DETAILS_URL, params);

      if (response.data.status !== 'OK') {
         console.warn(`Failed to get details for place_id ${placeId}: ${response.data.status}`);
         return null;
      }

      const place = response.data.result;
      
      return {
        name: place.name,
        address: place.formatted_address,
        phone: place.formatted_phone_number,
        website: place.website,
        rating: place.rating,
        reviews: place.user_ratings_total, // prompt asked for 'reviews', usually count is useful, or array of text. Sticking to simple count + reviews array if needed.
        recent_reviews: place.reviews ? place.reviews.slice(0, 3).map(r => r.text) : [], // extracting some text for AI analysis
        place_id: placeId
      };

    } catch (error) {
      console.error(`Error getting details for ${placeId}:`, error.message);
      return null;
    }
  }

  async makeRequestWithRetry(url, params, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await axios.get(url, { params });
            // Handle rate limiting (OVER_QUERY_LIMIT)
            if (response.data.status === 'OVER_QUERY_LIMIT') {
                throw new Error('OVER_QUERY_LIMIT');
            }
            return response;
        } catch (error) {
            if (i === retries - 1) throw error;
            const delay = Math.pow(2, i) * 1000;
            console.log(`Retrying request to ${url} (Attempt ${i + 2}/${retries}) after ${delay}ms`);
            await this.sleep(delay);
        }
    }
  }
}

module.exports = new GoogleMapsService();
