import React, { useState } from 'react';

function SimpleLocationSelector({ onLocationSelect, title, placeholder }) {
  const [inputValue, setInputValue] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Predefined locations in Lesotho
  const locations = {
    "Maseru Mall": [-29.3167, 27.4833],
    "Maseru Central": [-29.3100, 27.4780],
    "Roma": [-29.4500, 27.7333],
    "Mafeteng": [-29.8167, 27.2500],
    "Leribe": [-28.8667, 28.0500],
    "Mohale's Hoek": [-30.1500, 27.4833],
    "Butha-Buthe": [-28.7667, 28.2500],
    "Quthing": [-30.4000, 27.7000],
    "Qacha's Nek": [-30.1167, 28.6833],
    "Thaba-Tseka": [-29.5000, 28.6167]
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
          setError('Unable to get your current location. Please select from the list.');
        }
      );
    } else {
      setLoading(false);
      setError('Geolocation is not supported by this browser.');
    }
  };

  const handleInputSubmit = () => {
    if (inputValue.trim()) {
      // For custom input, use a default location
      onLocationSelect([-29.61, 28.23], inputValue);
      setUseCurrentLocation(false);
    }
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
          Select a location:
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

      {/* Current Location Button */}
      <button
        type="button"
        onClick={getCurrentLocation}
        disabled={loading}
        className="w-full py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {loading ? 'Getting Location...' : '📍 Use My Current Location'}
      </button>

      {/* Current Location Display */}
      {useCurrentLocation && currentLocation && (
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
          <p className="text-green-700 dark:text-green-300 text-sm">
            ✓ Using your current location
          </p>
        </div>
      )}
    </div>
  );
}

export default SimpleLocationSelector;