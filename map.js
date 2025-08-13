// Map initialization and handling for location selection
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the map at a default location (center of world)
    const map = L.map('map').setView([20, 0], 2);
    
    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Setup marker and popup variables
    let marker;
    let popup;
    
    // Function to create or update marker
    function updateMarker(latlng) {
        // Remove existing marker if any
        if (marker) {
            map.removeLayer(marker);
        }
        
        // Create new marker
        marker = L.marker(latlng).addTo(map);
        
        // Create popup content with button
        const isChineseLanguage = window.isChineseLanguage || false;
        const useThisLocation = isChineseLanguage ? '使用此位置' : 'Use this location';
        
        const popupContent = document.createElement('div');
        popupContent.className = 'location-popup';
        
        const coords = document.createElement('div');
        coords.innerHTML = `Lat: ${latlng.lat.toFixed(4)}, Lng: ${latlng.lng.toFixed(4)}`;
        
        const button = document.createElement('button');
        button.textContent = useThisLocation;
        button.onclick = function() {
            getWeatherByCoordinates(latlng.lat, latlng.lng);
            map.closePopup();
        };
        
        popupContent.appendChild(coords);
        popupContent.appendChild(button);
        
        // Add popup to marker
        marker.bindPopup(popupContent).openPopup();
    }
    
    // Handle map clicks for location selection
    map.on('click', function(e) {
        updateMarker(e.latlng);
    });
    
    // Try to get user's current location and center map there
    if (navigator.geolocation) {
        map.locate({setView: true, maxZoom: 10});
        
        map.on('locationfound', function(e) {
            updateMarker(e.latlng);
        });
    }
    
    // Make map responsive
    window.addEventListener('resize', function() {
        map.invalidateSize();
    });
});
