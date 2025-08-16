import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png'
});

// Custom icons
const pickupIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const driverIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function LeafletMap({ pickup, currentLocation }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const routingControlRef = useRef(null);
  
  // Validate coordinates
  const validPickup = pickup && Array.isArray(pickup) && pickup.length === 2 && 
                      !isNaN(pickup[0]) && !isNaN(pickup[1]);
                      
  const validCurrentLocation = currentLocation && Array.isArray(currentLocation) && 
                              currentLocation.length === 2 && 
                              !isNaN(currentLocation[0]) && !isNaN(currentLocation[1]);
  
  // Initialize map only once
  useEffect(() => {
    // Create map only if it doesn't exist
    if (!mapInstanceRef.current && mapRef.current) {
      console.log("Creating new map instance");
      
      // Generate unique ID for map container
      const mapId = `map-${Math.random().toString(36).substring(2, 9)}`;
      mapRef.current.id = mapId;
      
      // Use pickup location or current location as center if available
      let initialCenter;
      if (validPickup) {
        initialCenter = [pickup[0], pickup[1]];
      } else if (validCurrentLocation) {
        initialCenter = [currentLocation[0], currentLocation[1]];
      } else {
        // If no valid coordinates, use browser geolocation to get user's location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              if (mapInstanceRef.current) {
                mapInstanceRef.current.setView(
                  [position.coords.latitude, position.coords.longitude], 
                  13
                );
              }
            },
            (error) => {
              console.error("Geolocation error:", error);
            }
          );
        }
        // Start with a default view that will be updated by geolocation
        initialCenter = [0, 0];
      }
      
      mapInstanceRef.current = L.map(mapId).setView(initialCenter, 13);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);
    }
    
    // Clean up on unmount
    return () => {
      if (mapInstanceRef.current) {
        console.log("Removing map instance");
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);
  
  // Update markers and routing when coordinates change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    
    // Clear previous markers and base layers
    map.eachLayer(layer => {
      if (!(layer instanceof L.TileLayer) && 
          (layer instanceof L.Marker || 
           layer instanceof L.Polyline || 
           layer._route)) {
        map.removeLayer(layer);
      }
    });
    
    // Remove previous routing control
    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
      routingControlRef.current = null;
    }
    
    // Add pickup marker if valid
    if (validPickup) {
      console.log("Adding pickup marker at:", pickup);
      L.marker([pickup[0], pickup[1]], { icon: pickupIcon })
        .addTo(map)
        .bindPopup('Pickup Location');
      
      // Center map on pickup if no current location
      if (!validCurrentLocation) {
        map.setView([pickup[0], pickup[1]], 13);
      }
    }
    
    // Add current location marker if valid
    if (validCurrentLocation) {
      console.log("Adding current location marker at:", currentLocation);
      L.marker([currentLocation[0], currentLocation[1]], { icon: driverIcon })
        .addTo(map)
        .bindPopup('Your Location');
      
      // Add routing if both locations are valid
      if (validPickup && window.L && window.L.Routing) {
        console.log("Adding route from", currentLocation, "to", pickup);
        try {
          routingControlRef.current = L.Routing.control({
            waypoints: [
              L.latLng(currentLocation[0], currentLocation[1]),
              L.latLng(pickup[0], pickup[1])
            ],
            routeWhileDragging: false,
            showAlternatives: false,
            fitSelectedRoutes: true,
            lineOptions: {
              styles: [{ color: '#3388ff', weight: 6 }]
            },
            createMarker: function() { return null; } // Don't create default markers
          }).addTo(map);
          
          // Fit bounds to include both points
          const bounds = L.latLngBounds([
            [currentLocation[0], currentLocation[1]],
            [pickup[0], pickup[1]]
          ]);
          map.fitBounds(bounds, { padding: [50, 50] });
        } catch (error) {
          console.error("Error creating route:", error);
        }
      }
    }
  }, [pickup, currentLocation, validPickup, validCurrentLocation]);
  
  return (
    <div>
      <div ref={mapRef} style={{ height: '100%', width: '100%', minHeight: '300px', borderRadius: '0.5rem' }}></div>
      {(!validPickup || !validCurrentLocation) && (
        <div className="mt-2 p-2 bg-yellow-50 text-yellow-700 text-xs rounded">
          {!validPickup && <p>⚠️ Waiting for pickup location data...</p>}
          {!validCurrentLocation && <p>⚠️ Waiting for current location data...</p>}
        </div>
      )}
    </div>
  );
}

export default LeafletMap;