/**
 * Main Application Logic
 * Smart Garbage Reporting System
 */

document.addEventListener('DOMContentLoaded', () => {
    // State
    let reports = [];
    let currentFilters = { date: '', type: 'all', status: 'all' };
    let selectedLocation = null;
    let kolhapurMap = null;

    // View Elements
    const citizenView = document.getElementById('citizen-view');
    const officerView = document.getElementById('officer-view');
    const citizenBtn = document.getElementById('citizen-view-btn');
    const officerBtn = document.getElementById('officer-view-btn');

    // Form Elements
    const imageUploader = document.getElementById('image-uploader');
    const imageUploadInput = document.getElementById('image-upload-input');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const aiStatus = document.getElementById('ai-status');
    const aiResults = document.getElementById('ai-results');
    const locationInput = document.getElementById('location');
    const garbageTypeInput = document.getElementById('garbage-type');
    const severityInput = document.getElementById('severity');
    const descriptionInput = document.getElementById('description');
    const submitBtn = document.getElementById('submit-btn');
    const reportForm = document.getElementById('report-form');

    // Officer View Elements
    const reportsList = document.getElementById('reports-list');
    const noReportsMsg = document.getElementById('no-reports');
    const searchDateInput = document.getElementById('search-date');
    const searchTypeInput = document.getElementById('search-type');
    const searchStatusInput = document.getElementById('search-status');
    const filterBtn = document.getElementById('filter-btn');
    const resetBtn = document.getElementById('reset-btn');
    const filterContainer = document.querySelector('.filter-container');
    const activeFilters = document.getElementById('active-filters');
    const filterSummary = document.getElementById('filter-summary');
    
    // Map Modal Elements
    const mapModal = document.getElementById('map-modal');
    const mapPinBtn = document.getElementById('map-pin-btn');
    const closeMapBtn = document.getElementById('close-map-btn');
    const confirmLocationBtn = document.getElementById('confirm-location-btn');
    
    // Message Modal Elements
    const messageModal = document.getElementById('message-modal');
    const messageIcon = document.getElementById('message-icon');
    const messageTitle = document.getElementById('message-title');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    // --- Data Persistence ---
    const saveReports = () => {
        localStorage.setItem('garbageReports', JSON.stringify(reports));
    };

    const loadReports = () => {
        const storedReports = JSON.parse(localStorage.getItem('garbageReports')) || [];
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
        
        reports = storedReports.filter(report => new Date(report.timestamp) > tenDaysAgo);
        populateFilterDropdown();
    };

    // --- View Switching Logic ---
    const switchView = (view) => {
        if (view === 'citizen') {
            citizenView.classList.remove('hidden');
            officerView.classList.add('hidden');
            citizenBtn.classList.add('active');
            officerBtn.classList.remove('active');
        } else {
            citizenView.classList.add('hidden');
            officerView.classList.remove('hidden');
            citizenBtn.classList.remove('active');
            officerBtn.classList.add('active');
            applyFiltersAndRender();
        }
    };

    citizenBtn.addEventListener('click', () => switchView('citizen'));
    officerBtn.addEventListener('click', () => switchView('officer'));

    // --- Citizen Reporting Logic ---
    imageUploader.addEventListener('click', () => imageUploadInput.click());
    imageUploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                showMessage('Invalid File', 'Please upload a valid image file (e.g., JPG, PNG).', 'error');
                e.target.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                imagePreview.src = event.target.result;
                imagePreviewContainer.classList.remove('hidden');
                aiResults.classList.add('hidden');
                submitBtn.disabled = true;
                simulateAiDetection(file.name);
            };
            reader.readAsDataURL(file);
        }
    });

    const simulateAiDetection = (filename) => {
        aiStatus.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i>AI model analyzing image...`;
        aiStatus.classList.remove('text-green-600', 'text-red-600');
        aiStatus.classList.add('text-blue-600');
        
        garbageTypeInput.value = '';
        severityInput.value = '';
        aiResults.classList.add('hidden');

        setTimeout(() => {
            const garbageTypeMap = {
                'Plastic & Bottles': ['plastic', 'bottle'],
                'Construction Debris': ['construction', 'debris', 'brick', 'rubble'],
                'Green Waste': ['green', 'leaf', 'branch', 'garden', 'yard'],
                'Household Waste': ['food', 'organic', 'household', 'kitchen'],
                'Mixed Commercial': ['garbage', 'waste', 'trash', 'dump', 'litter', 'rubbish', 'pile']
            };

            let detectedType = null;
            const lowerFilename = filename.toLowerCase();
            const typeOrder = ['Plastic & Bottles', 'Construction Debris', 'Green Waste', 'Household Waste', 'Mixed Commercial'];

            for (const type of typeOrder) {
                if (garbageTypeMap[type].some(keyword => lowerFilename.includes(keyword))) {
                    detectedType = type;
                    break; 
                }
            }

            if (!detectedType) {
                aiStatus.innerHTML = `<i class="fas fa-times-circle mr-2"></i>Image does not appear to be garbage.`;
                aiStatus.classList.remove('text-blue-600');
                aiStatus.classList.add('text-red-600');
                submitBtn.disabled = true;
            } else {
                aiStatus.innerHTML = `<i class="fas fa-check-circle mr-2"></i>Detection Complete!`;
                aiStatus.classList.remove('text-blue-600');
                aiStatus.classList.add('text-green-600');
                
                const severities = ['Low', 'Medium', 'High'];
                garbageTypeInput.value = detectedType;
                severityInput.value = severities[Math.floor(Math.random() * severities.length)];

                aiResults.classList.remove('hidden');
                checkFormCompleteness();
            }
        }, 2000);
    };

    // --- Map Modal Logic ---
    mapPinBtn.addEventListener('click', () => {
        mapModal.classList.remove('hidden');
        
        // Initialize map if not already initialized
        if (!kolhapurMap) {
            setTimeout(() => {
                kolhapurMap = new KolhapurMap('map', {
                    onLocationSelect: (location) => {
                        selectedLocation = location;
                    }
                });
            }, 100);
        }
    });

    closeMapBtn.addEventListener('click', () => {
        mapModal.classList.add('hidden');
        selectedLocation = null;
    });

    confirmLocationBtn.addEventListener('click', () => {
        if (!kolhapurMap) {
            showMessage('Error', 'Map not initialized. Please try again.', 'error');
            return;
        }

        const location = kolhapurMap.getSelectedLocation();
        
        if (!location || !location.lat || !location.lon) {
            showMessage('Error', 'Please select a location on the map.', 'error');
            return;
        }

        selectedLocation = location;
        locationInput.value = `${location.address} (${location.lat.toFixed(6)}, ${location.lon.toFixed(6)})`;
        mapModal.classList.add('hidden');
        checkFormCompleteness();
    });

    // Close map modal when clicking outside
    mapModal.addEventListener('click', (e) => {
        if (e.target === mapModal) {
            mapModal.classList.add('hidden');
            selectedLocation = null;
        }
    });

    // --- Report Form Submission ---
    reportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!selectedLocation) {
            showMessage('Error', 'Please select a location on the map.', 'error');
            return;
        }

        const newReport = {
            id: (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2,9)),
            location: locationInput.value,
            latitude: selectedLocation.lat,
            longitude: selectedLocation.lon,
            address: selectedLocation.address,
            type: garbageTypeInput.value,
            severity: severityInput.value,
            description: descriptionInput.value,
            image: imagePreview.src,
            status: 'Pending',
            timestamp: new Date().toISOString()
        };
        
        reports.unshift(newReport);
        saveReports();
        populateFilterDropdown();
        showMessage('Success', `Report submitted successfully!`, 'success');
        resetForm();
        switchView('officer');
    });
    
    const checkFormCompleteness = () => {
        submitBtn.disabled = !(imagePreview.src && locationInput.value && garbageTypeInput.value && severityInput.value);
    };
    
    [locationInput, garbageTypeInput, severityInput].forEach(input => {
        input.addEventListener('change', checkFormCompleteness);
    });

    const resetForm = () => {
        reportForm.reset();
        imagePreview.src = '';
        imagePreviewContainer.classList.add('hidden');
        aiResults.classList.add('hidden');
        aiStatus.textContent = '';
        submitBtn.disabled = true;
        selectedLocation = null;
    };

    // --- Officer Dashboard Logic ---
    const populateFilterDropdown = () => {
        const uniqueTypes = [...new Set(reports.map(r => r.type))];
        searchTypeInput.innerHTML = '<option value="all">All Types</option>';
        uniqueTypes.sort().forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type;
            searchTypeInput.appendChild(option);
        });
    };
    
    const renderReports = (reportsToRender) => {
        reportsList.innerHTML = ''; 
        if (reportsToRender.length === 0) {
            reportsList.classList.add('hidden');
            noReportsMsg.classList.remove('hidden');
        } else {
            reportsList.classList.remove('hidden');
            noReportsMsg.classList.add('hidden');
            
            reportsToRender.forEach(report => {
                const reportCard = document.createElement('div');
                reportCard.className = 'card p-4 border-l-4 rounded-l-lg flex flex-col md:flex-row gap-4';
                
                let borderColor = 'border-yellow-400';
                if (report.status === 'In Progress') borderColor = 'border-blue-500';
                if (report.status === 'Resolved') borderColor = 'border-green-500';
                reportCard.classList.add(borderColor);

                reportCard.innerHTML = `
                    <div class="md:w-1/4">
                        <img src="${report.image}" class="rounded-lg object-cover w-full h-32 md:h-full">
                    </div>
                    <div class="flex-grow">
                        <div class="flex justify-between items-start">
                            <h3 class="font-bold text-lg">Location: ${report.location}</h3>
                            <span class="status-badge status-${report.status.toLowerCase().replace(' ','-')}">${report.status}</span>
                        </div>
                        <p class="text-gray-600"><strong class="text-gray-800">Type:</strong> ${report.type} | <strong class="text-gray-800">Severity:</strong> ${report.severity}</p>
                        <p class="text-gray-600 mt-1"><strong class="text-gray-800">Description:</strong> ${report.description || 'N/A'}</p>
                        ${report.latitude && report.longitude ? `
                            <p class="text-gray-600 mt-1"><strong class="text-gray-800">Coordinates:</strong> ${report.latitude.toFixed(6)}, ${report.longitude.toFixed(6)}</p>
                        ` : ''}
                        <p class="text-xs text-gray-400 mt-2">Reported on: ${new Date(report.timestamp).toLocaleString()}</p>
                    </div>
                    <div class="md:w-1/4 flex flex-col justify-center space-y-2">
                        <select data-id="${report.id}" class="status-changer w-full p-2 border border-gray-300 rounded-md">
                            <option value="Pending" ${report.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="In Progress" ${report.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${report.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                        </select>
                    </div>
                `;
                reportsList.appendChild(reportCard);
            });
        }
    };
    
    reportsList.addEventListener('change', (e) => {
        if (e.target.classList.contains('status-changer')) {
            const reportId = e.target.dataset.id;
            const newStatus = e.target.value;
            const report = reports.find(r => r.id === reportId);
            if (report) {
                report.status = newStatus;
                saveReports();
                applyFiltersAndRender(); 
            }
        }
    });

    const updateFilterSummary = () => {
        const filters = [];
        if (currentFilters.date) filters.push(`Date: ${currentFilters.date}`);
        if (currentFilters.type !== 'all') filters.push(`Type: ${currentFilters.type}`);
        if (currentFilters.status !== 'all') filters.push(`Status: ${currentFilters.status}`);
        
        if (filters.length > 0) {
            filterContainer.classList.add('filter-active');
            activeFilters.classList.remove('hidden');
            filterSummary.textContent = filters.join(' | ');
        } else {
            filterContainer.classList.remove('filter-active');
            activeFilters.classList.add('hidden');
        }
    };

    const applyFiltersAndRender = () => {
        const date = currentFilters.date;
        const type = currentFilters.type;
        const status = currentFilters.status;

        let filteredReports = reports.filter(report => {
            const reportDate = report.timestamp.split('T')[0];
            const dateMatch = !date || reportDate === date;
            const typeMatch = type === 'all' || report.type === type;
            const statusMatch = status === 'all' || report.status === status;
            return dateMatch && typeMatch && statusMatch;
        });

        updateFilterSummary();
        renderReports(filteredReports);
    };

    // Add input event listeners for real-time filtering
    [searchDateInput, searchTypeInput, searchStatusInput].forEach(input => {
        input.addEventListener('change', () => {
            currentFilters.date = searchDateInput.value;
            currentFilters.type = searchTypeInput.value;
            currentFilters.status = searchStatusInput.value;
            applyFiltersAndRender();
        });
    });

    filterBtn.addEventListener('click', () => {
        currentFilters.date = searchDateInput.value;
        currentFilters.type = searchTypeInput.value;
        currentFilters.status = searchStatusInput.value;
        applyFiltersAndRender();
    });

    resetBtn.addEventListener('click', () => {
        searchDateInput.value = '';
        searchTypeInput.value = 'all';
        searchStatusInput.value = 'all';
        currentFilters.date = '';
        currentFilters.type = 'all';
        currentFilters.status = 'all';
        applyFiltersAndRender();
    });
    
    // --- General Modal Logic ---
    function showMessage(title, text, type = 'info') {
         messageTitle.textContent = title;
         messageText.textContent = text;
         messageIcon.innerHTML = '';
         messageIcon.classList.remove('text-green-500', 'text-red-500', 'text-blue-500');

         if (type === 'success') {
             messageIcon.innerHTML = '<i class="fa-regular fa-circle-check"></i>';
             messageIcon.classList.add('text-green-500');
         } else if (type === 'error') {
              messageIcon.innerHTML = '<i class="fa-regular fa-circle-xmark"></i>';
             messageIcon.classList.add('text-red-500');
         } else {
             messageIcon.innerHTML = '<i class="fa-regular fa-bell"></i>';
             messageIcon.classList.add('text-blue-500');
         }
         messageModal.classList.remove('hidden');
    }
    
    closeMessageBtn.addEventListener('click', () => messageModal.classList.add('hidden'));

    // --- Initial Load ---
    loadReports();
    switchView('citizen');
});
