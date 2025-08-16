import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';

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

const passengerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function RealTimeMap({ pickup, dropoff, driverLocation, passengerLocation, userType }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const routingControlRef = useRef(null);
  const markersRef = useRef({});
  const mapIdRef = useRef(`map-${Math.random().toString(36).substring(2, 9)}`);
  
  // Initialize map
  useEffect(() => {
    if (!mapInstanceRef.current && mapRef.current) {
      // Set map ID
      mapRef.current.id = mapIdRef.current;
      
      // Determine initial center
      let initialCenter;
      if (userType === 'driver' && pickup) {
        initialCenter = pickup;
      } else if (userType === 'passenger' && driverLocation) {
        initialCenter = driverLocation;
      } else if (pickup) {
        initialCenter = pickup;
      } else {
        initialCenter = [-29.61, 28.23]; // Default to Lesotho
      }
      
      // Create map
      mapInstanceRef.current = L.map(mapIdRef.current).setView(initialCenter, 13);
      
      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);
    }
    
    // Clean up on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);
  
  // Update markers and routing
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    
    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      if (marker) map.removeLayer(marker);
    });
    markersRef.current = {};
    
    // Remove previous routing control
    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
      routingControlRef.current = null;
    }
    
    // Add pickup marker
    if (pickup) {
      markersRef.current.pickup = L.marker(pickup, { icon: pickupIcon })
        .addTo(map)
        .bindPopup('Pickup Location');
    }
    
    // Add dropoff marker
    if (dropoff) {
      markersRef.current.dropoff = L.marker(dropoff, { icon: pickupIcon })
        .addTo(map)
        .bindPopup('Dropoff Location');
    }
    
    // Add driver marker
    if (driverLocation) {
      markersRef.current.driver = L.marker(driverLocation, { icon: driverIcon })
        .addTo(map)
        .bindPopup('Driver Location');
    }
    
    // Add passenger marker
    if (passengerLocation) {
      markersRef.current.passenger = L.marker(passengerLocation, { icon: passengerIcon })
        .addTo(map)
        .bindPopup('Passenger Location');
    }
    
    // Add routing based on user type
    if (window.L && window.L.Routing) {
      try {
        let waypoints = [];
        
        if (userType === 'driver') {
          // Driver sees route to pickup location
          if (driverLocation && pickup) {
            waypoints = [
              L.latLng(driverLocation[0], driverLocation[1]),
              L.latLng(pickup[0], pickup[1])
            ];
          }
        } else {
          // Passenger sees driver's route to them
          if (driverLocation && pickup) {
            waypoints = [
              L.latLng(driverLocation[0], driverLocation[1]),
              L.latLng(pickup[0], pickup[1])
            ];
          }
        }
        
        if (waypoints.length === 2) {
          routingControlRef.current = L.Routing.control({
            waypoints: waypoints,
            routeWhileDragging: false,
            showAlternatives: false,
            fitSelectedRoutes: true,
            lineOptions: {
              styles: [{ color: '#3388ff', weight: 6 }]
            },
            createMarker: function() { return null; } // Don't create default markers
          }).addTo(map);
          
          // Get route info for ETA calculation
          routingControlRef.current.on('routesfound', function(e) {
            const routes = e.routes;
            const summary = routes[0].summary;
            // Calculate ETA
            const totalTimeSeconds = summary.totalTime;
            const totalTimeMinutes = Math.round(totalTimeSeconds / 60);
            
            // Update popup with ETA
            if (markersRef.current.driver) {
              markersRef.current.driver.bindPopup(`Driver Location<br>ETA: ${totalTimeMinutes} minutes`).openPopup();
            }
          });
        }
      } catch (error) {
        console.error("Error creating route:", error);
      }
    }
    
    // Fit bounds to include all markers
    const points = [pickup, dropoff, driverLocation, passengerLocation].filter(Boolean);
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
    
  }, [pickup, dropoff, driverLocation, passengerLocation, userType]);
  
  return (
    <div className="relative w-full h-full">
      <div 
        ref={mapRef} 
        style={{ height: '100%', width: '100%', minHeight: '400px', borderRadius: '0.5rem' }}
      ></div>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white dark:bg-slate-800 p-3 rounded-lg shadow-lg z-[1000]">
        <h4 className="text-sm font-semibold mb-2">Map Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
            <span className="text-xs">Pickup Location</span>
          </div>
          {dropoff && (
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-700 rounded-full mr-2"></div>
              <span className="text-xs">Dropoff Location</span>
            </div>
          )}
          {driverLocation && (
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-xs">Driver Location</span>
            </div>
          )}
          {passengerLocation && (
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
              <span className="text-xs">Passenger Location</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RealTimeMap;