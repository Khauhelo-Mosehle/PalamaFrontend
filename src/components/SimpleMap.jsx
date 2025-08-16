import React, { useState, useEffect } from 'react';

function SimpleMap({ onLocationSelect, initialLocation }) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  
  // Default center (Lesotho)
  const defaultCenter = { lat: -29.61, lng: 28.23 };
  
  useEffect(() => {
    // Load Google Maps API script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBhDflq5iJoIKuqHEO7yU2YHX0qdR0EwQQ&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapLoaded(true);
    document.head.appendChild(script);
    
    return () => {
      // Clean up
      document.head.removeChild(script);
    };
  }, []);
  
  useEffect(() => {
    if (!mapLoaded) return;
    
    // Initialize map
    const mapInstance = new window.google.maps.Map(document.getElementById('map'), {
      center: initialLocation || defaultCenter,
      zoom: 12,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    });
    
    setMap(mapInstance);
    
    // Add click listener
    mapInstance.addListener('click', (e) => {
      const location = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      placeMarker(location);
      onLocationSelect([location.lat, location.lng]);
    });
    
    // Place initial marker if location provided
    if (initialLocation) {
      placeMarker(initialLocation);
    }
    
    function placeMarker(location) {
      // Remove existing marker
      if (marker) marker.setMap(null);
      
      // Create new marker
      const newMarker = new window.google.maps.Marker({
        position: location,
        map: mapInstance,
        animation: window.google.maps.Animation.DROP
      });
      
      setMarker(newMarker);
      mapInstance.panTo(location);
    }
  }, [mapLoaded, initialLocation, onLocationSelect]);
  
  return (
    <div className="w-full h-64 rounded-lg overflow-hidden shadow-md border">
      <div id="map" style={{ height: '100%', width: '100%' }}></div>
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default SimpleMap;