# 🗑️ Smart Garbage Reporting System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-14%2B-green.svg)
![Express](https://img.shields.io/badge/Express-4.x-lightgrey.svg)

A web application for reporting garbage piles with AI-powered image detection and an interactive map restricted to Kolhapur City, Maharashtra, India.

## Features

- AI Image Analysis for garbage detection
- Interactive Leaflet map restricted to Kolhapur bounds
- Location search with autocomplete
- Geolocation with validation
- Dual dashboards (Citizen & Municipal Officer)
- Report management with status tracking

## Technologies

- **Node.js**, **Express.js** - Backend
- **Leaflet.js** - Interactive maps
- **HTML5, CSS3, JavaScript** - Frontend
- **Nominatim API** - Geocoding

## Map Data

- **Source**: OpenStreetMap via Leaflet.js
- **Bounds**: Kolhapur City (16.60°N to 16.80°N, 74.15°E to 74.35°E)
- **Center**: [16.6913, 74.2449]
- **Zoom Range**: 12-18
- Map is restricted to Kolhapur city limits

## How to Run

```bash
git clone https://github.com/rohankapase/ai-garbage-reporting-system.git
cd ai-garbage-reporting-system
npm install
npm start
```

Open http://localhost:3000 in your browser.

## Docker

```bash
docker build -t smart-garbage-reporting-system .
docker run -p 3000:3000 smart-garbage-reporting-system
```

## License

MIT License

## Author

[Rohan Kapase](https://github.com/rohankapase)
