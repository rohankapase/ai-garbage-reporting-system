/**
 * Search Module
 * Handles search API calls to backend server
 */

const API_BASE_URL = window.location.origin + '/api/location';

/**
 * Search for locations using backend API
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of search results
 */
async function searchLocation(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Search failed');
        }
        
        const data = await response.json();
        
        if (!data.success || !data.results) {
            throw new Error('Invalid response from server');
        }
        
        return data.results;
    } catch (error) {
        console.error('Search error:', error);
        throw error;
    }
}

/**
 * Reverse geocode coordinates using backend API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} Address information
 */
async function reverseGeocode(lat, lon) {
    try {
        const response = await fetch(`${API_BASE_URL}/reverse?lat=${lat}&lon=${lon}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Reverse geocoding failed');
        }
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error('Invalid response from server');
        }
        
        return {
            display_name: data.display_name,
            address: data.address || {},
            lat: parseFloat(data.lat),
            lon: parseFloat(data.lon)
        };
    } catch (error) {
        console.error('Reverse geocode error:', error);
        throw error;
    }
}
