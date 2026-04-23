/**
 * Map Module for Kolhapur City
 * Uses Leaflet.js for interactive mapping
 */

class KolhapurMap {
    constructor(mapContainerId, options = {}) {
        this.mapContainer = document.getElementById(mapContainerId);
        this.onLocationSelect = options.onLocationSelect || null;
        this.marker = null;
        this.map = null;
        this.searchTimeout = null;
        
        // Kolhapur bounds
        this.bounds = {
            south: 16.60,
            west: 74.15,
            north: 16.80,
            east: 74.35
        };
        
        // Default center (Kolhapur city center)
        this.defaultCenter = [16.6913, 74.2449];
        this.defaultZoom = 13;
        
        this.init();
    }
    
    init() {
        // Initialize Leaflet map
        this.map = L.map(this.mapContainer, {
            center: this.defaultCenter,
            zoom: this.defaultZoom,
            maxBounds: [
                [this.bounds.south, this.bounds.west],
                [this.bounds.north, this.bounds.east]
            ],
            maxBoundsViscosity: 1.0, // Prevents dragging outside bounds
            minZoom: 12,
            maxZoom: 18
        });
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(this.map);
        
        // Add click event listener
        this.map.on('click', (e) => this.handleMapClick(e));
        
        // Initialize search functionality
        this.initSearch();
        
        // Initialize "Use My Location" button
        this.initLocationButton();
    }
    
    handleMapClick(e) {
        const { lat, lng } = e.latlng;
        
        // Validate bounds
        if (!this.isWithinBounds(lat, lng)) {
            this.showError('Please select a location within Kolhapur city only.');
            return;
        }
        
        // Place marker
        this.placeMarker(lat, lng);
        
        // Reverse geocode to get address
        this.reverseGeocodeAndDisplay(lat, lng);
    }
    
    placeMarker(lat, lng) {
        // Remove existing marker
        this.removeMarker();
        
        // Create new draggable marker
        this.marker = L.marker([lat, lng], {
            draggable: true
        }).addTo(this.map);
        
        // Add click-to-remove event
        this.marker.on('click', () => {
            this.removeMarker();
            this.clearAddressDisplay();
        });
        
        // Add drag event listeners
        this.marker.on('dragend', (e) => {
            const { lat, lng } = e.target.getLatLng();
            
            // Validate bounds after drag
            if (!this.isWithinBounds(lat, lng)) {
                this.showError('Please select a location within Kolhapur city only.');
                // Move marker back to valid position
                this.marker.setLatLng([this.defaultCenter[0], this.defaultCenter[1]]);
                return;
            }
            
            this.reverseGeocodeAndDisplay(lat, lng);
        });
        
        // Pan map to marker
        this.map.panTo([lat, lng]);
    }
    
    removeMarker() {
        if (this.marker) {
            this.map.removeLayer(this.marker);
            this.marker = null;
        }
    }
    
    clearAddressDisplay() {
        const addressValue = document.getElementById('address-value');
        const addressCoordinates = document.getElementById('address-coordinates');
        
        if (addressValue) {
            addressValue.textContent = 'Click on the map to select a location';
        }
        
        if (addressCoordinates) {
            addressCoordinates.textContent = '';
        }
    }
    
    isWithinBounds(lat, lng) {
        return lat >= this.bounds.south && lat <= this.bounds.north &&
               lng >= this.bounds.west && lng <= this.bounds.east;
    }
    
    async reverseGeocodeAndDisplay(lat, lng) {
        this.showLoading();
        
        try {
            const addressData = await reverseGeocode(lat, lng);
            this.displayAddress(addressData);
            
            // Call callback if provided
            if (this.onLocationSelect) {
                this.onLocationSelect({
                    lat: lat,
                    lon: lng,
                    address: addressData.display_name
                });
            }
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            this.showError(error.message || 'Unable to get address for this location');
        } finally {
            this.hideLoading();
        }
    }
    
    initSearch() {
        const searchInput = document.getElementById('map-search-input');
        const searchResults = document.getElementById('search-results');
        
        if (!searchInput || !searchResults) return;
        
        // Search input event (live autocomplete)
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }
            
            if (query.length < 2) {
                searchResults.classList.remove('show');
                return;
            }
            
            // Debounce search for autocomplete
            this.searchTimeout = setTimeout(async () => {
                await this.performAutocomplete(query);
            }, 300);
        });
        
        // ENTER key event for direct search
        searchInput.addEventListener('keydown', async (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = e.target.value.trim();
                
                if (query.length >= 2) {
                    searchResults.classList.remove('show');
                    await this.performSearchAndPlaceMarker(query);
                }
            }
        });
        
        // Hide search results when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.remove('show');
            }
        });
    }
    
    async performAutocomplete(query) {
        const searchResults = document.getElementById('search-results');
        
        try {
            const results = await searchLocation(query);
            
            if (results.length === 0) {
                searchResults.innerHTML = '<div class="search-result-item">No results found in Kolhapur</div>';
                searchResults.classList.add('show');
                return;
            }
            
            searchResults.innerHTML = results.map((result, index) => `
                <div class="search-result-item" data-lat="${result.lat}" data-lon="${result.lon}" data-address="${encodeURIComponent(result.display_name)}" data-index="${index}">
                    ${result.display_name}
                </div>
            `).join('');
            
            searchResults.classList.add('show');
            
            // Add click handlers to results
            searchResults.querySelectorAll('.search-result-item').forEach(item => {
                // Hover effect (CSS class already handles this via :hover)
                // No need for inline JavaScript hover handling
                
                // Click handler
                item.addEventListener('click', () => {
                    const lat = parseFloat(item.dataset.lat);
                    const lon = parseFloat(item.dataset.lon);
                    const address = decodeURIComponent(item.dataset.address);
                    
                    // Zoom to location and place marker
                    this.map.setView([lat, lon], 16);
                    this.placeMarker(lat, lon);
                    this.displayAddress({
                        display_name: address,
                        lat: lat,
                        lon: lon
                    });
                    
                    // Hide dropdown and clear input
                    searchResults.classList.remove('show');
                    document.getElementById('map-search-input').value = '';
                    
                    // Call callback if provided
                    if (this.onLocationSelect) {
                        this.onLocationSelect({
                            lat: lat,
                            lon: lon,
                            address: address
                        });
                    }
                });
            });
        } catch (error) {
            console.error('Search error:', error);
            const errorMessage = error.message || 'Search failed. Please try again.';
            searchResults.innerHTML = `<div class="search-result-item">${errorMessage}</div>`;
            searchResults.classList.add('show');
        }
    }
    
    async performSearchAndPlaceMarker(query) {
        try {
            const results = await searchLocation(query);
            
            if (results.length === 0) {
                this.showError('No results found in Kolhapur for: ' + query);
                return;
            }
            
            // Use the first result
            const firstResult = results[0];
            const lat = firstResult.lat;
            const lon = firstResult.lon;
            const address = firstResult.display_name;
            
            // Zoom to location and place marker
            this.map.setView([lat, lon], 16);
            this.placeMarker(lat, lon);
            this.displayAddress({
                display_name: address,
                lat: lat,
                lon: lon
            });
            
            // Clear input
            document.getElementById('map-search-input').value = '';
            
            // Call callback if provided
            if (this.onLocationSelect) {
                this.onLocationSelect({
                    lat: lat,
                    lon: lon,
                    address: address
                });
            }
        } catch (error) {
            console.error('Search error:', error);
            const errorMessage = error.message || 'Search failed. Please try again.';
            this.showError(errorMessage);
        }
    }
    
    initLocationButton() {
        const locationBtn = document.getElementById('use-location-btn');
        
        if (!locationBtn) return;
        
        locationBtn.addEventListener('click', async () => {
            this.showLoading();
            
            try {
                const location = await getCurrentLocation();
                this.placeMarker(location.lat, location.lon);
                this.reverseGeocodeAndDisplay(location.lat, location.lon);
            } catch (error) {
                console.error('Location error:', error);
                this.showError(error.message || 'Unable to get your current location');
            } finally {
                this.hideLoading();
            }
        });
    }
    
    displayAddress(addressData) {
        const addressValue = document.getElementById('address-value');
        const addressCoordinates = document.getElementById('address-coordinates');
        
        if (addressValue) {
            addressValue.textContent = addressData.display_name || 'Address not found';
        }
        
        if (addressCoordinates) {
            addressCoordinates.textContent = `Latitude: ${addressData.lat.toFixed(6)}, Longitude: ${addressData.lon.toFixed(6)}`;
        }
        
        this.hideError();
    }
    
    showLoading() {
        const addressValue = document.getElementById('address-value');
        if (addressValue) {
            addressValue.innerHTML = '<span class="loading-spinner"></span> Fetching address...';
        }
    }
    
    hideLoading() {
        // Loading state will be replaced by address data
    }
    
    showError(message) {
        const errorElement = document.getElementById('location-error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, 5000);
    }
    
    hideError() {
        const errorElement = document.getElementById('location-error');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    }
    
    getSelectedLocation() {
        if (!this.marker) return null;
        
        const latLng = this.marker.getLatLng();
        const addressValue = document.getElementById('address-value');
        
        return {
            lat: latLng.lat,
            lon: latLng.lng,
            address: addressValue ? addressValue.textContent : ''
        };
    }
    
    destroy() {
        if (this.map) {
            this.map.remove();
        }
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }
    }
}
