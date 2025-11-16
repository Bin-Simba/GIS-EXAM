// Define Uganda geographic bounds and initialize the map constrained to Uganda
const ugandaBounds = L.latLngBounds([
    -1.48, 29.57
], [
    4.23, 35.03
]);

// Initialize the map constrained to Uganda
const map = L.map('map', {
    maxBounds: ugandaBounds,
    maxBoundsViscosity: 1.0,
    minZoom: 6,
    maxZoom: 17,
    worldCopyJump: false,
    preferCanvas: true,
    markerZoomAnimation: false,
    zoomAnimationThreshold: 4,
    wheelDebounceTime: 80,
    wheelPxPerZoomLevel: 120
}).setView([0.347596, 32.582520], 10); // Centered on Kampala with higher zoom

// Define tile layers
const baseLayers = [
    {
        name: 'OSM',
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            attribution: '&copy; OpenStreetMap contributors',
            noWrap: true, bounds: ugandaBounds, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 1, detectRetina: false
        }
    },
    {
        name: 'Carto Light',
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        options: {
            attribution: '&copy; OpenStreetMap & CARTO',
            noWrap: true, bounds: ugandaBounds, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 1, detectRetina: true
        }
    },
    {
        name: 'Carto Dark',
        url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        options: {
            attribution: '&copy; OpenStreetMap & CARTO',
            noWrap: true, bounds: ugandaBounds, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 1, detectRetina: true
        }
    }
];

let baseLayerIndex = 0;
let baseLayer = L.tileLayer(baseLayers[baseLayerIndex].url, baseLayers[baseLayerIndex].options).addTo(map);

function cycleBaseLayer() {
    const next = (baseLayerIndex + 1) % baseLayers.length;
    map.removeLayer(baseLayer);
    baseLayerIndex = next;
    baseLayer = L.tileLayer(baseLayers[baseLayerIndex].url, baseLayers[baseLayerIndex].options).addTo(map);
}

// (Optional) Additional overlay layers can be added here later if needed

// Variables to store map layers
let markersLayer = L.layerGroup().addTo(map);
let heatLayer;
let userMarker;
let userAccuracyCircle;

// Icon options for different severity levels
const iconOptions = {
    fatal: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    },
    serious: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    },
    minor: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    },
    fatal_custom: {
        iconUrl: 'DEATH.jpg',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    }
};

// Utility to ensure a point lies within Uganda
function isInUganda(latlng) {
    return ugandaBounds.contains(L.latLng(latlng));
}


// Utility: debounce
function debounce(fn, wait) {
    let t;
    return function(...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
    };
}

// Function to create popup content
function createPopupContent(accident) {
    return `
        <div class="accident-popup">
            <h3>Accident #${accident.id}</h3>
            <p class="accident-date"><i class="fas fa-calendar-alt"></i> ${accident.date}</p>
            <p><i class="fas fa-car-crash"></i> <strong>Type:</strong> ${formatType(accident.type)}</p>
            <p><i class="fas fa-exclamation-triangle"></i> <strong>Severity:</strong> <span class="severity-${accident.severity}">${accident.severity.charAt(0).toUpperCase() + accident.severity.slice(1)}</span></p>
            <p><i class="fas fa-location-dot"></i> <strong>Coords:</strong> ${formatCoords(accident.location[0], accident.location[1])}
                <button class="copy-coords-btn" data-lat="${accident.location[0]}" data-lng="${accident.location[1]}" title="Copy coordinates" style="margin-left:8px; padding:4px 6px; font-size:12px;">Copy</button>
            </p>
            <p class="accident-description"><i class="fas fa-info-circle"></i> <strong>Description:</strong> ${accident.description}</p>
        </div>
    `;
}

// Format accident type for display
function formatType(type) {
    return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('-');
}

function formatCoords(lat, lng) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// Function to display markers on the map
function displayMarkers(filteredData) {
    // Clear existing markers
    markersLayer.clearLayers();
    
    // Add new markers based on filtered data
    filteredData.forEach(accident => {
        // Create custom HTML icon with embedded details
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div class="marker-arrow ${accident.severity}">
                    <div class="marker-content">
                        <div class="marker-type">${formatType(accident.type)}</div>
                        <div class="marker-details">${accident.date}</div>
                    </div>
                </div>
            `,
            iconSize: [120, 40],
            iconAnchor: [10, 40]
        });
        
        // Use the custom icon for all markers except fatal ones
        const iconToUse = accident.severity === 'fatal' ? L.icon(iconOptions.fatal_custom) : customIcon;
        
        const marker = L.marker(accident.location, {icon: iconToUse});
         markersLayer.addLayer(marker);
    });
}

// Function to display heatmap
function displayHeatmap(filteredData) {
    // Remove existing heatmap if it exists
    if (heatLayer) {
        map.removeLayer(heatLayer);
    }
    
    // Create heatmap data points
    const heatData = filteredData.map(accident => {
        // Adjust intensity based on severity
        let intensity = 0.5;
        if (accident.severity === 'serious') intensity = 0.7;
        if (accident.severity === 'fatal') intensity = 1;
        
        return [...accident.location, intensity];
    });
    
    // Create and add heatmap layer
    heatLayer = L.heatLayer(heatData, {
        radius: 25,
        blur: 15,
        maxZoom: 10
    }).addTo(map);
}

// Function to update statistics panel
function updateStatistics(filteredData) {
    // Count accidents by severity
    const totalCount = filteredData.length;
    const fatalCount = filteredData.filter(a => a.severity === 'fatal').length;
    const seriousCount = filteredData.filter(a => a.severity === 'serious').length;
    const minorCount = filteredData.filter(a => a.severity === 'minor').length;
    
    // Update statistics in the panel
    document.getElementById('total-count').textContent = totalCount;
    document.getElementById('fatal-count').textContent = fatalCount;
    document.getElementById('serious-count').textContent = seriousCount;
    document.getElementById('minor-count').textContent = minorCount;
}

// Function to update visualization based on filters
function updateVisualization() {
    const severityFilter = document.getElementById('severity-filter').value;
    const typeFilter = document.getElementById('type-filter').value;
    const visualizationType = document.getElementById('visualization-type').value;
    
    // Filter data based on selected filters
    let filteredData = accidentData;
    
    if (severityFilter !== 'all') {
        filteredData = filteredData.filter(accident => accident.severity === severityFilter);
    }
    
    if (typeFilter !== 'all') {
        filteredData = filteredData.filter(accident => accident.type === typeFilter);
    }
    
    // Keep only points that are within Uganda
    filteredData = filteredData.filter(accident => isInUganda(accident.location));
    
    // Display appropriate visualization
    if (visualizationType === 'markers') {
        if (heatLayer) {
            map.removeLayer(heatLayer);
        }
        displayMarkers(filteredData);
    } else {
        markersLayer.clearLayers();
        displayHeatmap(filteredData);
    }
    
    // Update statistics panel
    updateStatistics(filteredData);
}

// Debounced version for smoother UI
const updateVisualizationDebounced = debounce(updateVisualization, 120);

// Set up event listeners for filters
document.getElementById('severity-filter').addEventListener('change', updateVisualizationDebounced);
document.getElementById('type-filter').addEventListener('change', updateVisualizationDebounced);
document.getElementById('visualization-type').addEventListener('change', updateVisualizationDebounced);
const locateBtn = document.getElementById('locate-btn');
if (locateBtn) locateBtn.addEventListener('click', locateUser);

// Map type controls removed (using single Layers button to cycle base maps)

// Wire the map-controls layer button to cycle base maps
(function attachLayerButton() {
    const btn = document.querySelector('.map-controls .fa-layer-group')?.closest('button');
    if (btn) btn.addEventListener('click', cycleBaseLayer);
})();

// Category chips: set type filter and refresh
(function attachChips() {
    const chips = document.querySelectorAll('.chip');
    const typeSelect = document.getElementById('type-filter');
    if (!chips || !typeSelect) return;
    chips.forEach(ch => ch.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        ch.classList.add('active');
        const type = ch.getAttribute('data-type') || 'all';
        typeSelect.value = type;
        updateVisualizationDebounced();
    }));
})();

// Search with Nominatim (bounded to Uganda)
(function attachSearch() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    let searchMarker;
    const runSearch = debounce(async () => {
        const q = (input.value || '').trim();
        if (!q) { results.style.display = 'none'; results.innerHTML = ''; return; }
        const sw = ugandaBounds.getSouthWest();
        const ne = ugandaBounds.getNorthEast();
        const viewbox = `${sw.lng},${ne.lat},${ne.lng},${sw.lat}`;
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&bounded=1&viewbox=${viewbox}&countrycodes=ug&addressdetails=1&limit=7`;
        try {
            const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
            const data = await resp.json();
            if (!Array.isArray(data) || data.length === 0) { results.innerHTML = '<div class="search-item">No results</div>'; results.style.display = 'block'; return; }
            results.innerHTML = data.map(item => `<div class="search-item" data-lat="${item.lat}" data-lon="${item.lon}">
                <strong>${item.display_name.split(',')[0]}</strong><br>
                <small>${item.display_name}</small>
            </div>`).join('');
            results.style.display = 'block';
        } catch (e) {
            results.innerHTML = '<div class="search-item">Search failed</div>';
            results.style.display = 'block';
        }
    }, 250);

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => { if (results.innerHTML) results.style.display = 'block'; });
    document.addEventListener('click', (e) => {
        if (!results.contains(e.target) && e.target !== input) results.style.display = 'none';
    });
    results.addEventListener('click', (e) => {
        const item = e.target.closest('.search-item');
        if (!item) return;
        const lat = parseFloat(item.getAttribute('data-lat'));
        const lon = parseFloat(item.getAttribute('data-lon'));
        const latlng = [lat, lon];
        if (!isInUganda(latlng)) return;
        results.style.display = 'none';
        map.flyTo(latlng, Math.max(map.getZoom(), 15), { duration: 0.8 });
        if (searchMarker) map.removeLayer(searchMarker);
        searchMarker = L.marker(latlng, { title: 'Search result' }).addTo(map)
            .bindPopup(`<strong>Search Result</strong><br>${formatCoords(lat, lon)}`).openPopup();
    });
})();

// Map layer toggles removed (not present in UI)

// Map tools removed (not present in UI)

// Initialize visualization with all data
updateVisualization();

// Coordinates popup builder for map clicks
function buildCoordsPopupContent(lat, lng) {
    return `<strong>Coordinates</strong><br>${formatCoords(lat, lng)}<br>
    <button class="copy-coords-btn" data-lat="${lat}" data-lng="${lng}" style="margin-top:6px; padding:4px 6px; font-size:12px;">Copy</button>`;
}

function reverseGeocode(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
    return fetch(url, { headers: { 'Accept': 'application/json' } })
        .then(res => {
            if (!res.ok) throw new Error('Reverse geocoding failed');
            return res.json();
        })
        .then(data => data.name || data.display_name || '')
        .catch(() => '');
}

function locateUser() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude, accuracy } = position.coords;
            const latlng = [latitude, longitude];

            // Ignore locations outside Uganda
            if (!ugandaBounds.contains(L.latLng(latlng))) {
                alert('Your location is outside Uganda and will not be displayed.');
                return;
            }

            if (userMarker) {
                map.removeLayer(userMarker);
            }
            if (userAccuracyCircle) {
                map.removeLayer(userAccuracyCircle);
            }

            userMarker = L.marker(latlng, { title: 'Your location' }).addTo(map).bindPopup('You are here');
            userAccuracyCircle = L.circle(latlng, {
                radius: accuracy,
                color: '#2b8a3e',
                fillColor: '#69db7c',
                fillOpacity: 0.15,
                weight: 2
            }).addTo(map);

            map.setView(latlng, Math.max(map.getZoom(), 14));
            const base = `You are here`;
            const meta = `<br><small>${latitude.toFixed(5)}, ${longitude.toFixed(5)} • ±${Math.round(accuracy)}m</small>`;
            userMarker.setPopupContent(`${base}${meta}<br><em>Fetching place name…</em>`).openPopup();

            reverseGeocode(latitude, longitude).then(name => {
                const placeText = name ? `: ${name}` : '';
                userMarker.setPopupContent(`${base}${placeText}${meta}<br><small>Data: OSM/Nominatim</small>`);
            });
        },
        (err) => {
            console.error('Geolocation error:', err);
            alert(err.message || 'Unable to retrieve your location.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

// Show coordinates popup on map click with Copy button
map.on('click', (e) => {
    const { lat, lng } = e.latlng;
    L.popup()
        .setLatLng(e.latlng)
        .setContent(buildCoordsPopupContent(lat, lng))
        .openOn(map);
});

// Handle copy button in any popup
map.on('popupopen', (e) => {
    const el = e.popup.getElement();
    if (!el) return;
    const btn = el.querySelector('.copy-coords-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const lat = parseFloat(btn.getAttribute('data-lat'));
        const lng = parseFloat(btn.getAttribute('data-lng'));
        const text = `${lat}, ${lng}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                btn.textContent = 'Copied!';
                setTimeout(() => (btn.textContent = 'Copy'), 1200);
            }).catch(() => alert('Failed to copy'));
        } else {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            btn.textContent = 'Copied!';
            setTimeout(() => (btn.textContent = 'Copy'), 1200);
        }
    });
});

// Bottom-left coordinate readout control
const MouseCoords = L.Control.extend({
    options: { position: 'bottomleft' },
    onAdd: function() {
        const div = L.DomUtil.create('div', 'mouse-coords');
        div.style.background = 'rgba(255,255,255,0.9)';
        div.style.padding = '6px 8px';
        div.style.borderRadius = '6px';
        div.style.boxShadow = '0 1px 4px rgba(0,0,0,0.2)';
        div.style.fontSize = '12px';
        div.textContent = 'Lat, Lng: —';
        this._container = div;
        return div;
    },
    setText: function(text) {
        if (this._container) this._container.textContent = text;
    }
});
const mouseCoordsCtrl = new MouseCoords();
map.addControl(mouseCoordsCtrl);
map.on('mousemove', (e) => {
    mouseCoordsCtrl.setText(`Lat, Lng: ${formatCoords(e.latlng.lat, e.latlng.lng)}`);
});

// Fly-to on hotspot click (map titles to coordinates)
const hotspotTargets = {
    'Kampala-Jinja Highway': [0.4255, 33.2039],
    'Northern Bypass, Kampala': [0.3550, 32.6000],
    'Mbarara-Masaka Road': [-0.4700, 31.1900],
    'Gulu-Kampala Highway': [1.8000, 32.5000],
    'Fort Portal-Bundibugyo Road': [0.6701, 30.6748]
};

document.querySelectorAll('.hotspot-item').forEach(item => {
    const titleEl = item.querySelector('h3');
    if (!titleEl) return;
    const name = titleEl.textContent.trim();
    const coords = hotspotTargets[name];
    if (!coords) return;
    item.addEventListener('click', () => {
        const target = L.latLng(coords);
        if (isInUganda(target)) {
            map.flyTo(target, Math.max(map.getZoom(), 10), { duration: 0.8 });
        } else {
            map.flyToBounds(ugandaBounds, { duration: 0.8 });
        }
    });
});