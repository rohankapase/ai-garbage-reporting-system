/**
 * Utility Module for Geolocation Operations
 * Browser-based geolocation and bounds validation
 */

const KOLHAPUR_BOUNDS = {
    south: 16.60,
    west: 74.15,
    north: 16.80,
    east: 74.35
};

/**
 * Check if coordinates are within Kolhapur bounds
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {boolean} True if within bounds
 */
function isWithinKolhapur(lat, lon) {
    return lat >= KOLHAPUR_BOUNDS.south && lat <= KOLHAPUR_BOUNDS.north &&
           lon >= KOLHAPUR_BOUNDS.west && lon <= KOLHAPUR_BOUNDS.east;
}

/**
 * Get user's current location
 * @returns {Promise<Object>} Location object with lat and lon
 */
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                
                // Check if within Kolhapur bounds
                if (!isWithinKolhapur(latitude, longitude)) {
                    reject(new Error('Your current location is outside Kolhapur city'));
                    return;
                }
                
                resolve({
                    lat: latitude,
                    lon: longitude
                });
            },
            (error) => {
                let errorMessage = 'Unable to retrieve your location';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied. Please enable location services.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out.';
                        break;
                }
                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    });
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        isWithinKolhapur,
        getCurrentLocation,
        KOLHAPUR_BOUNDS
    };
}
