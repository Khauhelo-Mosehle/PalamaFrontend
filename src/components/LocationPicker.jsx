import React, { useState, useEffect, useRef } from 'react';

/**
 * A Google Maps-like location picker component
 */
function LocationPicker({ onPickupSelect, onDropoffSelect, initialPickup, initialDropoff }) {
  const [pickupLocation, setPickupLocation] = useState(initialPickup || null);
  const [dropoffLocation, setDropoffLocation] = useState(initialDropoff || null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeField, setActiveField] = useState(null); // 'pickup' or 'dropoff'
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropoffMarkerRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  
  // Initialize map
  useEffect(() => {
    // Create map iframe with unique ID
    const mapId = `map-${Math.random().toString(36).substring(2, 9)}`;
    if (mapRef.current) {
      mapRef.current.id = mapId;
    }
    
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(location);
          
          // If no pickup location is set, use current location
          if (!pickupLocation) {
            handleLocationSelect(location, 'Current Location', 'pickup');
          }
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
    
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);
  
  // Update map when locations change
  useEffect(() => {
    updateMap();
  }, [pickupLocation, dropoffLocation]);
  
  // Handle search input
  const handleSearchInput = (e, type) => {
    const query = e.target.value;
    setSearchQuery(query);
    setActiveField(type);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (query.length > 2) {
      setIsSearching(true);
      
      // Debounce search
      searchTimeoutRef.current = setTimeout(() => {
        searchLocation(query);
      }, 500);
    } else {
      setSearchResults([]);
    }
  };
  
  // Search for location
  const searchLocation = async (query) => {
    try {
      // Use Nominatim API for geocoding (OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=ls`
      );
      
      const data = await response.json();
      
      // Format results
      const results = data.map(item => ({
        name: item.display_name,
        location: [parseFloat(item.lat), parseFloat(item.lon)]
      }));
      
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching location:", error);
    } finally {
      setIsSearching(false);
    }
  };
  
  // Handle location selection
  const handleLocationSelect = (location, name, type) => {
    if (type === 'pickup') {
      setPickupLocation({ coords: location, name });
      if (onPickupSelect) {
        onPickupSelect(location, name);
      }
    } else {
      setDropoffLocation({ coords: location, name });
      if (onDropoffSelect) {
        onDropoffSelect(location, name);
      }
    }
    
    setSearchResults([]);
    setSearchQuery('');
    setActiveField(null);
  };
  
  // Use current location
  const useCurrentLocationAsPickup = () => {
    if (currentLocation) {
      handleLocationSelect(currentLocation, 'Current Location', 'pickup');
    }
  };

  // Use current location for dropoff
  const useCurrentLocationAsDropoff = () => {
    if (currentLocation) {
      handleLocationSelect(currentLocation, 'Current Location', 'dropoff');
    }
  };
  
  // Handle map click for location selection
  const handleMapClick = (e) => {
    // If we're in an iframe, we can't directly handle clicks
    // This is handled by the message listener below
  };
  
  // Listen for messages from the iframe
  useEffect(() => {
    const handleMessage = (event) => {
      // Verify the message is from our map
      if (event.data && event.data.type === 'map_click') {
        const { lat, lng } = event.data;
        
        // If we're actively selecting a location, use the clicked point
        if (activeField) {
          // Reverse geocode to get location name
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
            .then(response => response.json())
            .then(data => {
              const name = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
              handleLocationSelect([lat, lng], name, activeField);
            })
            .catch(error => {
              console.error("Error reverse geocoding:", error);
              // Use coordinates as name if geocoding fails
              handleLocationSelect([lat, lng], `${lat.toFixed(6)}, ${lng.toFixed(6)}`, activeField);
            });
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeField]);
  
  // Update map with markers
  const updateMap = () => {
    // Build map URL with markers
    let markers = [];
    let centerLat, centerLng, zoom = 14;
    
    if (pickupLocation?.coords) {
      markers.push(`${pickupLocation.coords[0]},${pickupLocation.coords[1]},greenm`);
      centerLat = pickupLocation.coords[0];
      centerLng = pickupLocation.coords[1];
    }
    
    if (dropoffLocation?.coords) {
      markers.push(`${dropoffLocation.coords[0]},${dropoffLocation.coords[1]},redm`);
      
      // If both pickup and dropoff are set, center between them
      if (pickupLocation?.coords) {
        centerLat = (pickupLocation.coords[0] + dropoffLocation.coords[0]) / 2;
        centerLng = (pickupLocation.coords[1] + dropoffLocation.coords[1]) / 2;
        
        // Calculate zoom based on distance
        const latDiff = Math.abs(pickupLocation.coords[0] - dropoffLocation.coords[0]);
        const lngDiff = Math.abs(pickupLocation.coords[1] - dropoffLocation.coords[1]);
        const maxDiff = Math.max(latDiff, lngDiff);
        zoom = Math.max(12, Math.min(16, Math.floor(14 - Math.log2(maxDiff * 111))));
      } else {
        centerLat = dropoffLocation.coords[0];
        centerLng = dropoffLocation.coords[1];
      }
    }
    
    // If no locations set, use current location
    if (!centerLat && currentLocation) {
      centerLat = currentLocation[0];
      centerLng = currentLocation[1];
    }
    
    // Default to Maseru if no locations available
    if (!centerLat) {
      centerLat = -29.3167;
      centerLng = 27.4833;
    }
    
    // Build the URL with clickable map parameter
    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${centerLng-0.02},${centerLat-0.02},${centerLng+0.02},${centerLat+0.02}&layer=mapnik&marker=${markers.join(";")}&map_click=1`;
    
    // Update iframe src
    if (mapRef.current) {
      const iframe = mapRef.current.querySelector('iframe');
      if (iframe) {
        iframe.src = mapUrl;
      } else {
        // Create iframe if it doesn't exist
        const newIframe = document.createElement('iframe');
        newIframe.src = mapUrl;
        newIframe.width = '100%';
        newIframe.height = '100%';
        newIframe.style.border = '0';
        newIframe.allowFullscreen = true;
        newIframe.loading = 'lazy';
        newIframe.referrerPolicy = 'no-referrer-when-downgrade';
        mapRef.current.appendChild(newIframe);
      }
    }
  };
  
  // Generate directions URL
  const getDirectionsUrl = () => {
    if (pickupLocation?.coords && dropoffLocation?.coords) {
      return `https://www.openstreetmap.org/directions?from=${pickupLocation.coords[0]},${pickupLocation.coords[1]}&to=${dropoffLocation.coords[0]},${dropoffLocation.coords[1]}`;
    }
    return null;
  };
  
  return (
    <div className="location-picker">
      {/* Pickup input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Pickup Location
        </label>
        <div className="relative">
          <input
            type="text"
            value={activeField === 'pickup' ? searchQuery : (pickupLocation?.name || '')}
            onChange={(e) => handleSearchInput(e, 'pickup')}
            onFocus={() => setActiveField('pickup')}
            placeholder="Enter pickup location or click on map"
            className="input-field w-full pl-10 pr-4 py-2"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <button
            type="button"
            onClick={useCurrentLocationAsPickup}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-600"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
      
      {/* Dropoff input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Dropoff Location
        </label>
        <div className="relative">
          <input
            type="text"
            value={activeField === 'dropoff' ? searchQuery : (dropoffLocation?.name || '')}
            onChange={(e) => handleSearchInput(e, 'dropoff')}
            onFocus={() => setActiveField('dropoff')}
            placeholder="Enter dropoff location or click on map"
            className="input-field w-full pl-10 pr-4 py-2"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <button
            type="button"
            onClick={useCurrentLocationAsDropoff}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-600"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
      
      {/* Map selection instructions */}
      <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-800 dark:text-blue-300">
        <p>
          {activeField === 'pickup' 
            ? "Click on the map to select your pickup location" 
            : activeField === 'dropoff' 
              ? "Click on the map to select your dropoff location" 
              : "Select a field and click on the map to choose a location"}
        </p>
      </div>
      
      {/* Search results */}
      {activeField && searchResults.length > 0 && (
        <div className="mb-4 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
          <ul className="py-1">
            {searchResults.map((result, index) => (
              <li key={index}>
                <button
                  type="button"
                  className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm"
                  onClick={() => handleLocationSelect(result.location, result.name, activeField)}
                >
                  {result.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Loading indicator */}
      {isSearching && (
        <div className="mb-4 text-center">
          <div className="inline-block h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
          <span className="text-sm text-slate-500">Searching locations...</span>
        </div>
      )}
      
      {/* Map */}
      <div className="mb-4 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700" style={{ height: '300px' }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }}></div>
      </div>
      
      {/* Directions link */}
      {getDirectionsUrl() && (
        <div className="mb-4 text-center">
          <a
            href={getDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center justify-center"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            Get Directions
          </a>
        </div>
      )}
    </div>
  );
}

export default LocationPicker;