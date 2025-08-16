import React from 'react';

/**
 * A simple map display component that doesn't rely on external mapping libraries or API calls.
 * Uses embedded iframe to OpenStreetMap instead of API calls.
 */
function SimpleMapDisplay({ pickup, currentLocation }) {
  // Validate coordinates
  const validPickup = pickup && Array.isArray(pickup) && pickup.length === 2 && 
                      !isNaN(pickup[0]) && !isNaN(pickup[1]);
                      
  const validCurrentLocation = currentLocation && Array.isArray(currentLocation) && 
                              currentLocation.length === 2 && 
                              !isNaN(currentLocation[0]) && !isNaN(currentLocation[1]);
  
  // Generate OpenStreetMap iframe URL
  const getMapUrl = () => {
    if (validPickup && validCurrentLocation) {
      // Show both points
      return `https://www.openstreetmap.org/export/embed.html?bbox=${pickup[1]-0.02},${pickup[0]-0.02},${pickup[1]+0.02},${pickup[0]+0.02}&layer=mapnik&marker=${pickup[0]},${pickup[1]};${currentLocation[0]},${currentLocation[1]}`;
    } else if (validPickup) {
      // Show only pickup point
      return `https://www.openstreetmap.org/export/embed.html?bbox=${pickup[1]-0.02},${pickup[0]-0.02},${pickup[1]+0.02},${pickup[0]+0.02}&layer=mapnik&marker=${pickup[0]},${pickup[1]}`;
    } else if (validCurrentLocation) {
      // Show only current location
      return `https://www.openstreetmap.org/export/embed.html?bbox=${currentLocation[1]-0.02},${currentLocation[0]-0.02},${currentLocation[1]+0.02},${currentLocation[0]+0.02}&layer=mapnik&marker=${currentLocation[0]},${currentLocation[1]}`;
    }
    return null;
  };
  
  // Get directions URL for external navigation
  const getDirectionsUrl = () => {
    if (!validPickup || !validCurrentLocation) return null;
    return `https://www.openstreetmap.org/directions?from=${currentLocation[0]},${currentLocation[1]}&to=${pickup[0]},${pickup[1]}`;
  };
  
  const mapUrl = getMapUrl();
  const directionsUrl = getDirectionsUrl();
  
  return (
    <div className="flex flex-col items-center">
      {mapUrl ? (
        <>
          <div className="relative w-full h-full min-h-[300px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
            <iframe 
              src={mapUrl}
              width="100%" 
              height="100%" 
              style={{border: 0, height: '300px'}}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Map"
            ></iframe>
            
            {/* Legend */}
            <div className="absolute bottom-2 right-2 bg-white dark:bg-slate-800 p-2 rounded-md shadow-md text-xs">
              {validPickup && (
                <div className="flex items-center mb-1">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                  <span>Pickup Location</span>
                </div>
              )}
              {validCurrentLocation && (
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div>
                  <span>Your Location</span>
                </div>
              )}
            </div>
          </div>
          
          {/* External directions link */}
          {directionsUrl && (
            <a 
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 text-blue-600 hover:text-blue-800 text-sm flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Open detailed directions in OpenStreetMap
            </a>
          )}
        </>
      ) : (
        <div className="w-full h-full min-h-[300px] bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
          <div className="text-center text-slate-500 dark:text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <p>Waiting for location data...</p>
          </div>
        </div>
      )}
      
      {/* Location information */}
      <div className="w-full mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {validPickup && (
          <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
            <p className="text-sm font-medium text-green-800 dark:text-green-300">Pickup Location</p>
            <p className="text-xs text-green-600 dark:text-green-400">{pickup[0].toFixed(6)}, {pickup[1].toFixed(6)}</p>
          </div>
        )}
        
        {validCurrentLocation && (
          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Your Location</p>
            <p className="text-xs text-blue-600 dark:text-blue-400">{currentLocation[0].toFixed(6)}, {currentLocation[1].toFixed(6)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SimpleMapDisplay;