# Smart Garbage Reporting System

A web application for reporting garbage piles with AI-powered image detection and Kolhapur-restricted interactive map.

## Features

- **AI Image Analysis**: Simulates garbage detection from uploaded images
- **Interactive Map**: Leaflet-based map restricted to Kolhapur City bounds
- **Location Search**: Search for places within Kolhapur using Nominatim geocoding
- **Geolocation**: Use current location (validates if within Kolhapur)
- **Marker Management**: Click to place marker, click marker to remove, draggable markers
- **Autocomplete**: Live search suggestions while typing
- **Two Views**: Citizen Reporter and Municipal Officer dashboard
- **Report Management**: Submit, view, filter, and update status of garbage reports

## Project Structure

```
smart-garbage-reporting-system/
│
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── css/
│   │   └── styles.css      # All application styles
│   └── js/
│       ├── api.js          # Utility functions (geolocation, bounds validation)
│       ├── search.js       # Search API calls to backend
│       ├── map.js          # Leaflet map logic with Kolhapur restrictions
│       └── app.js          # Main application logic
│
├── backend/
│   ├── server.js           # Express server
│   └── routes/
│       └── location.js     # Location API routes (Nominatim proxy)
│
├── package.json            # Node.js dependencies
└── README.md              # This file
```

## Prerequisites

- Node.js (v14.0.0 or higher)
- npm (comes with Node.js)

## Installation

1. **Clone or download the project**

2. **Install backend dependencies:**
   ```bash
   cd "d:\PROJECT\Smart Garbage Reporting System"
   npm install
   ```

## Running the Application

1. **Start the backend server:**
   ```bash
   npm start
   ```
   Or:
   ```bash
   node backend/server.js
   ```

2. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

The server will serve the frontend files and handle API requests.

## API Endpoints

### Search Location
```
GET /api/location/search?q={query}
```
Searches for locations within Kolhapur using Nominatim API.

**Parameters:**
- `q` (required): Search query (e.g., "Rajarampuri")

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "lat": 16.6913,
      "lon": 74.2449,
      "display_name": "Rajarampuri, Kolhapur, Maharashtra, India",
      "address": { ... }
    }
  ]
}
```

### Reverse Geocoding
```
GET /api/location/reverse?lat={lat}&lon={lon}
```
Converts coordinates to address.

**Parameters:**
- `lat` (required): Latitude
- `lon` (required): Longitude

**Response:**
```json
{
  "success": true,
  "display_name": "Full address string",
  "address": { ... },
  "lat": 16.6913,
  "lon": 74.2449
}
```

## Kolhapur Map Restrictions

The map is strictly restricted to Kolhapur City bounds:
- **South-West**: [16.60, 74.15]
- **North-East**: [16.80, 74.35]
- **Default Center**: [16.6913, 74.2449]
- **Zoom Range**: 12-18

Users cannot pan outside these bounds, and all search results are filtered to ensure they're within Kolhapur.

## Error Handling

The application provides specific error messages:
- "No locations found in Kolhapur" - When search returns no results
- "Network error, try again" - When backend API is unreachable
- "Server error" - When an unexpected error occurs
- "Please select a location within Kolhapur city only" - When user tries to select location outside bounds

## Development

### Frontend Technologies
- HTML5
- CSS3 (with Tailwind CSS via CDN)
- Vanilla JavaScript
- Leaflet.js (Interactive maps)
- Font Awesome (Icons)

### Backend Technologies
- Node.js
- Express.js
- Native HTTPS module (for Nominatim API calls)

### External APIs
- **OpenStreetMap Nominatim**: Used for geocoding and reverse geocoding
  - Base URL: https://nominatim.openstreetmap.org
  - Required User-Agent header is set by backend

## Troubleshooting

### "Search failed. Please try again."
- Ensure the backend server is running
- Check browser console for network errors
- Verify internet connection (Nominatim API requires internet)

### Map not loading
- Check that Leaflet CSS and JS are loaded (CDN)
- Ensure the map container has defined height
- Check browser console for JavaScript errors

### Geolocation not working
- Ensure location services are enabled in browser
- Check if browser supports Geolocation API
- Verify you're within Kolhapur bounds (if using "Use My Location")

## License

MIT

## Credits

- Map data © OpenStreetMap contributors
- Leaflet.js - Interactive maps
- Nominatim - Geocoding service
