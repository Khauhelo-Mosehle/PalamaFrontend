import React, { useState } from 'react';
import MapPicker from './MapPicker';

function LocationInput({ onLocationSelect, title, placeholder }) {
  const [inputValue, setInputValue] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [useMap, setUseMap] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(coords);
          onLocationSelect(coords, 'Current Location');
          setUseCurrentLocation(true);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoading(false);
          alert('Unable to get your current location. Please enter manually or use the map.');
        }
      );
    } else {
      setLoading(false);
      alert('Geolocation is not supported by this browser.');
    }
  };

  const handleInputSubmit = () => {
    if (inputValue.trim()) {
      // For demo purposes, we'll use a fixed coordinate for text input
      // In production, you'd use a geocoding service
      const demoCoords = [-29.61, 28.23]; // Lesotho center
      onLocationSelect(demoCoords, inputValue);
      setUseCurrentLocation(false);
    }
  };

  const handleMapSelect = (coords) => {
    onLocationSelect(coords, `Map Location (${coords[0].toFixed(4)}, ${coords[1].toFixed(4)})`);
    setUseCurrentLocation(false);
    setUseMap(false);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      
      {/* Input Method Selector */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setUseMap(!useMap)}
          className={`px-3 py-1 text-sm rounded-lg transition-colors ${
            useMap ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          Use Map
        </button>
        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={loading}
          className="px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Getting Location...' : 'Use Current Location'}
        </button>
      </div>

      {/* Text Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className="input-field flex-1"
          onKeyPress={(e) => e.key === 'Enter' && handleInputSubmit()}
        />
        <button
          type="button"
          onClick={handleInputSubmit}
          className="btn-primary text-sm px-4"
        >
          Set
        </button>
      </div>

      {/* Current Location Display */}
      {useCurrentLocation && currentLocation && (
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
          <p className="text-green-700 dark:text-green-300 text-sm">
            ✓ Using your current location
          </p>
        </div>
      )}

      {/* Map Selector */}
      {useMap && (
        <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-800">
          <p className="text-sm text-gray-600 mb-2">Click on the map to select location</p>
          <MapPicker onLocationSelect={handleMapSelect} />
        </div>
      )}
    </div>
  );
}

export default LocationInput;