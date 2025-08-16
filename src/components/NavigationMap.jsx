import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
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

const NavigationMap = ({ pickup, currentLocation }) => {
  // Default to Lesotho center if no locations provided
  const mapCenter = pickup ? [pickup[0], pickup[1]] : [-29.61, 28.23];
  
  // Create routing control when map is ready
  const mapRef = React.useRef(null);
  
  useEffect(() => {
    if (!mapRef.current || !pickup || !currentLocation) return;
    
    const map = mapRef.current;
    
    // Create routing control
    const routingControl = L.Routing.control({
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
    
    // Clean up on unmount
    return () => {
      map.removeControl(routingControl);
    };
  }, [pickup, currentLocation, mapRef.current]);
  
  return (
    <MapContainer 
      center={mapCenter} 
      zoom={13} 
      style={{ height: '400px', width: '100%', borderRadius: '0.5rem' }}
      whenCreated={map => { mapRef.current = map; }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {pickup && (
        <Marker position={[pickup[0], pickup[1]]} icon={pickupIcon}>
          <Popup>Pickup Location</Popup>
        </Marker>
      )}
      
      {currentLocation && (
        <Marker position={[currentLocation[0], currentLocation[1]]} icon={driverIcon}>
          <Popup>Your Location</Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default NavigationMap;