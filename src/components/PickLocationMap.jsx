import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// LocationPicker component to handle map clicks
const LocationPicker = ({ onSelect }) => {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onSelect([lat, lng]);
    },
  });
  return null;
};

function PickLocationMap({ onSelect, title = "Click on the map to select location" }) {
  const DEFAULT_CENTER = [-29.61, 28.23]; // Lesotho center
  const [position, setPosition] = useState(null);

  const handleSelect = (coords) => {
    setPosition(coords);
    onSelect(coords);
  };

  return (
    <div className="w-full">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <div className="w-full h-48 sm:h-64 lg:h-80 rounded-lg overflow-hidden shadow-md border">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={12}
          className="h-full w-full z-10"
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={false}
          touchZoom={true}
          dragging={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <LocationPicker onSelect={handleSelect} />
          {position && (
            <Marker position={position}>
              <Popup>Selected Location</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
      {position && (
        <p className="text-xs text-green-600 mt-2">
          ✓ Location selected: {position[0].toFixed(4)}, {position[1].toFixed(4)}
        </p>
      )}
    </div>
  );
}

export default PickLocationMap;