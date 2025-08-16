import React, { useState } from 'react';
import SimpleMap from './SimpleMap';

function LocationSelector({ onLocationSelect, title, placeholder }) {
  const [inputValue, setInputValue] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [useMap, setUseMap] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Predefined locations in Lesotho
  const locations = {
    "Maseru Mall": [-29.3167, 27.4833],
    "Maseru Central": [-29.3100, 27.4780],
    "Roma": [-29.4500, 27.7333],
    "Mafeteng": [-29.8167, 27.2500],
    "Leribe": [-28.8667, 28.0500]
  };

  const getCurrentLocation = () => {
    setLoading(true);
    setError(null);
    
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
          setError('Unable to get your current location. Please enter manually or use the map.');
        }
      );
    } else {
      setLoading(false);
      setError('Geolocation is not supported by this browser.');
    }
  };

  const handleInputSubmit = () => {
    if (inputValue.trim()) {
      // Check if it's a predefined location
      if (locations[inputValue]) {
        onLocationSelect(locations[inputValue], inputValue);
      } else {
        // For custom input, use a default location
        onLocationSelect([-29.61, 28.23], inputValue);
      }
      setUseCurrentLocation(false);
    }
  };

  const handleMapSelect = (coords) => {
    onLocationSelect(coords, `Selected Location (${coords[0].toFixed(4)}, ${coords[1].toFixed(4)})`);
    setUseCurrentLocation(false);
  };

  const handleSelectChange = (e) => {
    const location = e.target.value;
    if (location && locations[location]) {
      setInputValue(location);
      onLocationSelect(locations[location], location);
    }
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
          {useMap ? 'Hide Map' : 'Use Map'}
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

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
          <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
        </div>
      )}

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

      {/* Predefined Locations */}
      <div>
        <label className="block text-sm text-slate-600 dark:text-slate-400 mb-1">
          Or select a location:
        </label>
        <select 
          className="input-field w-full"
          onChange={handleSelectChange}
          value={Object.keys(locations).includes(inputValue) ? inputValue : ""}
        >
          <option value="">Select a location</option>
          {Object.keys(locations).map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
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
          <SimpleMap 
            onLocationSelect={handleMapSelect} 
            initialLocation={currentLocation ? 
              { lat: currentLocation[0], lng: currentLocation[1] } : 
              null
            }
          />
        </div>
      )}
    </div>
  );
}

export default LocationSelector;