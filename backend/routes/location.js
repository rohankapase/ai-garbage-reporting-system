/**
 * Location Routes
 * Proxies requests to OpenStreetMap Nominatim API
 * Adds required User-Agent header and Kolhapur bounds restriction
 */

const express = require('express');
const router = express.Router();
const https = require('https');

// Kolhapur bounds for restriction
const KOLHAPUR_BOUNDS = {
    viewbox: '74.15,16.80,74.35,16.60', // west,north,east,south
    bounded: 1,
    countrycodes: 'in'
};

/**
 * Search for locations using Nominatim API
 * GET /api/location/search?q={query}
 */
router.get('/search', async (req, res) => {
    const query = req.query.q;
    
    if (!query || query.trim().length < 2) {
        return res.status(400).json({
            error: 'Invalid query',
            message: 'Query must be at least 2 characters long'
        });
    }
    
    try {
        // Build Nominatim API URL with Kolhapur restrictions
        const encodedQuery = encodeURIComponent(query);
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedQuery}&bounded=${KOLHAPUR_BOUNDS.bounded}&viewbox=${KOLHAPUR_BOUNDS.viewbox}&countrycodes=${KOLHAPUR_BOUNDS.countrycodes}&limit=5`;
        
        // Make request to Nominatim with required User-Agent header
        const options = {
            headers: {
                'User-Agent': 'SmartGarbageReporting/1.0 (https://github.com/yourusername/garbage-reporting)',
                'Accept': 'application/json'
            }
        };
        
        https.get(url, options, (nominatimRes) => {
            let data = '';
            
            nominatimRes.on('data', (chunk) => {
                data += chunk;
            });
            
            nominatimRes.on('end', () => {
                try {
                    const results = JSON.parse(data);
                    
                    if (results.length === 0) {
                        return res.status(404).json({
                            error: 'No results found',
                            message: 'No locations found in Kolhapur for your search'
                        });
                    }
                    
                    // Format results for frontend
                    const formattedResults = results.map(result => ({
                        lat: parseFloat(result.lat),
                        lon: parseFloat(result.lon),
                        display_name: result.display_name,
                        address: result.address || {}
                    }));
                    
                    res.json({
                        success: true,
                        results: formattedResults
                    });
                } catch (parseError) {
                    console.error('JSON parse error:', parseError);
                    res.status(500).json({
                        error: 'Parse error',
                        message: 'Failed to parse API response'
                    });
                }
            });
        }).on('error', (error) => {
            console.error('Nominatim API error:', error);
            res.status(503).json({
                error: 'Service unavailable',
                message: 'Unable to connect to location service. Please try again.'
            });
        });
        
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            error: 'Server error',
            message: 'An unexpected error occurred'
        });
    }
});

/**
 * Reverse geocoding - convert lat/lng to address
 * GET /api/location/reverse?lat={lat}&lon={lon}
 */
router.get('/reverse', async (req, res) => {
    const lat = req.query.lat;
    const lon = req.query.lon;
    
    if (!lat || !lon) {
        return res.status(400).json({
            error: 'Missing coordinates',
            message: 'Both lat and lon parameters are required'
        });
    }
    
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=en`;
        
        const options = {
            headers: {
                'User-Agent': 'SmartGarbageReporting/1.0 (https://github.com/yourusername/garbage-reporting)',
                'Accept': 'application/json'
            }
        };
        
        https.get(url, options, (nominatimRes) => {
            let data = '';
            
            nominatimRes.on('data', (chunk) => {
                data += chunk;
            });
            
            nominatimRes.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    
                    if (result.error) {
                        return res.status(404).json({
                            error: 'Address not found',
                            message: result.error
                        });
                    }
                    
                    // Verify the address is within Kolhapur
                    const isWithinKolhapur = result.address && 
                        (result.address.city === 'Kolhapur' || 
                         result.address.town === 'Kolhapur' ||
                         result.address.county === 'Kolhapur' ||
                         result.display_name.includes('Kolhapur'));
                    
                    if (!isWithinKolhapur) {
                        return res.status(400).json({
                            error: 'Location outside bounds',
                            message: 'The selected location is outside Kolhapur city'
                        });
                    }
                    
                    res.json({
                        success: true,
                        display_name: result.display_name,
                        address: result.address || {},
                        lat: lat,
                        lon: lon
                    });
                } catch (parseError) {
                    console.error('JSON parse error:', parseError);
                    res.status(500).json({
                        error: 'Parse error',
                        message: 'Failed to parse API response'
                    });
                }
            });
        }).on('error', (error) => {
            console.error('Nominatim API error:', error);
            res.status(503).json({
                error: 'Service unavailable',
                message: 'Unable to connect to location service. Please try again.'
            });
        });
        
    } catch (error) {
        console.error('Reverse geocode error:', error);
        res.status(500).json({
            error: 'Server error',
            message: 'An unexpected error occurred'
        });
    }
});

module.exports = router;
