import React from 'react';

/**
 * A simple map component that doesn't use Leaflet to avoid errors
 */
function SimpleMapView({ pickup, dropoff, driverLocation, passengerLocation, userType }) {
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
  
  // Generate OpenStreetMap URL
  const generateMapUrl = () => {
    // Base coordinates (center of the map)
    let centerLat, centerLng, zoom = 14;
    let markers = [];
    
    // Add valid markers
    if (validPickup) {
      markers.push(`${pickup[0]},${pickup[1]},greenm`);
    }
    
    if (validDropoff) {
      markers.push(`${dropoff[0]},${dropoff[1]},orangem`);
    }
    
    if (validDriverLocation) {
      markers.push(`${driverLocation[0]},${driverLocation[1]},bluem`);
    }
    
    if (validPassengerLocation) {
      markers.push(`${passengerLocation[0]},${passengerLocation[1]},redm`);
    }
    
    // Determine center based on available points
    if (userType === 'driver' && validDriverLocation && validPickup) {
      // Center between driver and pickup
      centerLat = (driverLocation[0] + pickup[0]) / 2;
      centerLng = (driverLocation[1] + pickup[1]) / 2;
      
      // Calculate zoom based on distance
      const latDiff = Math.abs(driverLocation[0] - pickup[0]);
      const lngDiff = Math.abs(driverLocation[1] - pickup[1]);
      const maxDiff = Math.max(latDiff, lngDiff);
      zoom = Math.max(12, Math.min(16, Math.floor(14 - Math.log2(maxDiff * 111))));
    } else if (userType === 'passenger' && validPassengerLocation && validDriverLocation) {
      // Center between passenger and driver
      centerLat = (passengerLocation[0] + driverLocation[0]) / 2;
      centerLng = (passengerLocation[1] + driverLocation[1]) / 2;
      
      // Calculate zoom based on distance
      const latDiff = Math.abs(passengerLocation[0] - driverLocation[0]);
      const lngDiff = Math.abs(passengerLocation[1] - driverLocation[1]);
      const maxDiff = Math.max(latDiff, lngDiff);
      zoom = Math.max(12, Math.min(16, Math.floor(14 - Math.log2(maxDiff * 111))));
    } else if (validPickup) {
      // Center on pickup
      centerLat = pickup[0];
      centerLng = pickup[1];
    } else if (validDriverLocation) {
      // Center on driver
      centerLat = driverLocation[0];
      centerLng = driverLocation[1];
    } else if (validPassengerLocation) {
      // Center on passenger
      centerLat = passengerLocation[0];
      centerLng = passengerLocation[1];
    } else {
      // Default to Maseru
      centerLat = -29.3167;
      centerLng = 27.4833;
    }
    
    // Build the URL
    return `https://www.openstreetmap.org/export/embed.html?bbox=${centerLng-0.02},${centerLat-0.02},${centerLng+0.02},${centerLat+0.02}&layer=mapnik&marker=${markers.join(";")}`;
  };
  
  // Generate directions URL
  const generateDirectionsUrl = () => {
    if (userType === 'driver' && validDriverLocation && validPickup) {
      return `https://www.openstreetmap.org/directions?from=${driverLocation[0]},${driverLocation[1]}&to=${pickup[0]},${pickup[1]}`;
    } else if (validPickup && validDropoff) {
      return `https://www.openstreetmap.org/directions?from=${pickup[0]},${pickup[1]}&to=${dropoff[0]},${dropoff[1]}`;
    }
    return null;
  };
  
  // Calculate ETA (simple estimate)
  const calculateEta = () => {
    if (userType === 'driver' && validDriverLocation && validPickup) {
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
  
  const mapUrl = generateMapUrl();
  const directionsUrl = generateDirectionsUrl();
  const eta = calculateEta();
  
  return (
    <div className="flex flex-col h-full">
      {/* Map */}
      <div className="relative flex-grow rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
        <iframe 
          src={mapUrl}
          width="100%" 
          height="100%" 
          style={{border: 0, minHeight: '300px'}}
          allowFullScreen={true}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Map"
        ></iframe>
      </div>
      
      {/* Legend and Info */}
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
          
          {validPickup && (
            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              <div><strong>Pickup:</strong> {pickup[0].toFixed(6)}, {pickup[1].toFixed(6)}</div>
              {validDriverLocation && <div><strong>Distance:</strong> {calculateDistance(driverLocation, pickup).toFixed(2)} km</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
  
  // Helper function to calculate distance
  function calculateDistance(point1, point2) {
    const lat1 = point1[0];
    const lon1 = point1[1];
    const lat2 = point2[0];
    const lon2 = point2[1];
    
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
  }
}

export default SimpleMapView;