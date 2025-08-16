import React, { useEffect } from 'react';

/**
 * Component to handle map clicks from OpenStreetMap iframe
 */
function MapClickHandler({ onMapClick }) {
  useEffect(() => {
    // Function to handle messages from the iframe
    const handleMessage = (event) => {
      // Check if the message is a map click
      if (event.data && event.data.type === 'map_click') {
        const { lat, lng } = event.data;
        
        // Call the callback with the coordinates
        if (onMapClick) {
          onMapClick(lat, lng);
        }
      }
    };
    
    // Add event listener for messages
    window.addEventListener('message', handleMessage);
    
    // Clean up
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [onMapClick]);
  
  // This component doesn't render anything
  return null;
}

export default MapClickHandler;