import React, { useEffect, useRef } from 'react';

/**
 * A map component that maintains its state between renders
 * and doesn't reload when real-time updates occur
 */
function PersistentMap({ pickup, dropoff, driverLocation, passengerLocation, userType }) {
  const mapRef = useRef(null);
  const mapInitializedRef = useRef(false);
  const markersRef = useRef({
    pickup: null,
    dropoff: null,
    driver: null,
    passenger: null
  });
  
  // Validate coordinates
  const validPickup = pickup && Array.isArray(pickup) && pickup.length === 2 && 
                      !isNaN(pickup[0]) && !isNaN(pickup[1]);
                      
  const validDropoff = dropoff && Array.isArray(dropoff) && dropoff.length === 2 && 
                      !isNaN(dropoff[0]) && !isNaN(dropoff[1]);
                      
  const validDriverLocation = driverLocation && Array.isArray(driverLocation) && 
                              driverLocation.length === 2 && 
                              !isNaN(driverLocation[0]) && !isNaN(driverLocation[1]);
                              
  const validPassengerLocation = passengerLocation && Array.isArray(passengerLocation) && 
                                passengerLocation.length === 2 && 
                                !isNaN(passengerLocation[0]) && !isNaN(passengerLocation[1]);
  
  // Initialize map once
  useEffect(() => {
    if (!mapInitializedRef.current && mapRef.current) {
      // Create a unique ID for the map container
      const mapId = `map-${Math.random().toString(36).substring(2, 9)}`;
      mapRef.current.id = mapId;
      
      // Determine initial center and markers
      let markers = [];
      let centerLat, centerLng, zoom = 14;
      
      // Add markers based on available coordinates
      if (validPickup) {
        markers.push(`${pickup[0]},${pickup[1]},greenm`);
        centerLat = pickup[0];
        centerLng = pickup[1];
      }
      
      if (validDropoff) {
        markers.push(`${dropoff[0]},${dropoff[1]},orangem`);
        
        if (validPickup) {
          // Center between pickup and dropoff
          centerLat = (pickup[0] + dropoff[0]) / 2;
          centerLng = (pickup[1] + dropoff[1]) / 2;
          
          // Calculate zoom based on distance
          const latDiff = Math.abs(pickup[0] - dropoff[0]);
          const lngDiff = Math.abs(pickup[1] - dropoff[1]);
          const maxDiff = Math.max(latDiff, lngDiff);
          zoom = Math.max(12, Math.min(16, Math.floor(14 - Math.log2(maxDiff * 111))));
        } else {
          centerLat = dropoff[0];
          centerLng = dropoff[1];
        }
      }
      
      if (validDriverLocation) {
        markers.push(`${driverLocation[0]},${driverLocation[1]},bluem`);
        
        if (!centerLat) {
          centerLat = driverLocation[0];
          centerLng = driverLocation[1];
        }
      }
      
      if (validPassengerLocation) {
        markers.push(`${passengerLocation[0]},${passengerLocation[1]},redm`);
        
        if (!centerLat) {
          centerLat = passengerLocation[0];
          centerLng = passengerLocation[1];
        }
      }
      
      // Default to Maseru if no coordinates
      if (!centerLat) {
        centerLat = -29.3167;
        centerLng = 27.4833;
      }
      
      // Create iframe with initial map
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${centerLng-0.02},${centerLat-0.02},${centerLng+0.02},${centerLat+0.02}&layer=mapnik&marker=${markers.join(";")}`;
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.style.border = '0';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      
      // Add iframe to container
      mapRef.current.appendChild(iframe);
      
      // Mark as initialized
      mapInitializedRef.current = true;
    }
  }, []);
  
  // Update driver and passenger markers without reloading the map
  useEffect(() => {
    if (mapInitializedRef.current && mapRef.current) {
      // Get the iframe
      const iframe = mapRef.current.querySelector('iframe');
      if (!iframe) return;
      
      // Extract current URL parameters
      const currentSrc = iframe.src;
      const urlParts = currentSrc.split('marker=');
      if (urlParts.length < 2) return;
      
      // Parse current markers
      const markerPart = urlParts[1];
      const markers = markerPart.split(';');
      
      // Update or add driver marker
      if (validDriverLocation) {
        const driverMarkerIndex = markers.findIndex(m => m.includes('bluem'));
        const driverMarker = `${driverLocation[0]},${driverLocation[1]},bluem`;
        
        if (driverMarkerIndex >= 0) {
          markers[driverMarkerIndex] = driverMarker;
        } else {
          markers.push(driverMarker);
        }
      }
      
      // Update or add passenger marker
      if (validPassengerLocation) {
        const passengerMarkerIndex = markers.findIndex(m => m.includes('redm'));
        const passengerMarker = `${passengerLocation[0]},${passengerLocation[1]},redm`;
        
        if (passengerMarkerIndex >= 0) {
          markers[passengerMarkerIndex] = passengerMarker;
        } else {
          markers.push(passengerMarker);
        }
      }
      
      // Rebuild URL with updated markers
      const newSrc = `${urlParts[0]}marker=${markers.join(';')}`;
      
      // Only update if the URL has changed
      if (newSrc !== currentSrc) {
        iframe.src = newSrc;
      }
    }
  }, [driverLocation, passengerLocation]);
  
  // Calculate ETA
  const calculateEta = () => {
    if (validDriverLocation && validPickup) {
      // Simple distance calculation
      const lat1 = driverLocation[0];
      const lon1 = driverLocation[1];
      const lat2 = pickup[0];
      const lon2 = pickup[1];
      
      const R = 6371; // Radius of the earth in km
      const dLat = deg2rad(lat2 - lat1);
      const dLon = deg2rad(lon2 - lon1);
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2); 
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
      const distance = R * c; // Distance in km
      
      // Assume average speed of 40 km/h
      return Math.round(distance * 60 / 40);
    }
    return null;
  };
  
  function deg2rad(deg) {
    return deg * (Math.PI/180);
  }
  
  // Generate directions URL
  const getDirectionsUrl = () => {
    if (userType === 'driver' && validDriverLocation && validPickup) {
      return `https://www.openstreetmap.org/directions?from=${driverLocation[0]},${driverLocation[1]}&to=${pickup[0]},${pickup[1]}`;
    } else if (validPickup && validDropoff) {
      return `https://www.openstreetmap.org/directions?from=${pickup[0]},${pickup[1]}&to=${dropoff[0]},${dropoff[1]}`;
    }
    return null;
  };
  
  const eta = calculateEta();
  const directionsUrl = getDirectionsUrl();
  
  return (
    <div className="flex flex-col h-full">
      {/* Map */}
      <div className="relative flex-grow rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
        <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: '300px' }}></div>
      </div>
      
      {/* ETA and Directions */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Legend */}
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
          <h4 className="text-sm font-semibold mb-2">Map Legend</h4>
          <div className="grid grid-cols-2 gap-2">
            {validPickup && (
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-xs">Pickup Location</span>
              </div>
            )}
            {validDropoff && (
              <div className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                <span className="text-xs">Dropoff Location</span>
              </div>
            )}
            {validDriverLocation && (
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-xs">Driver Location</span>
              </div>
            )}
            {validPassengerLocation && (
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="text-xs">Passenger Location</span>
              </div>
            )}
          </div>
        </div>
        
        {/* ETA and Directions */}
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
          {eta && (
            <div className="mb-2">
              <span className="text-sm font-semibold">Estimated Time: </span>
              <span className="text-sm text-blue-600 dark:text-blue-400">{eta} minutes</span>
            </div>
          )}
          
          {directionsUrl && (
            <a 
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Open detailed directions
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default PersistentMap;