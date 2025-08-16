// This script is injected into the OpenStreetMap iframe to handle map clicks
(function() {
  // Wait for the map to load
  window.addEventListener('load', function() {
    // Find the map element
    const map = document.getElementById('map');
    if (!map) return;
    
    // Add click event listener to the map
    map.addEventListener('click', function(e) {
      // Get the coordinates from the click event
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      
      // Send message to parent window
      window.parent.postMessage({
        type: 'map_click',
        lat: lat,
        lng: lng
      }, '*');
    });
  });
})();