import React, { useState, useEffect } from 'react';
import axios from 'axios';

function EnhancedLocationSelector({ onLocationSelect, title, placeholder }) {
  const [inputValue, setInputValue] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [locations, setLocations] = useState({});
  const [categoryLocations, setCategoryLocations] = useState({});
  const [loadingLocations, setLoadingLocations] = useState(true);

  // Fetch locations from API
  useEffect(() => {
    const fetchLocations = async () => {
      setLoadingLocations(true);
      try {
        // Try to fetch from API
        const response = await axios.get('http://localhost:5000/api/locations');
        if (response.data) {
          setLocations(response.data.popularLocations || {});
          setCategoryLocations(response.data.categoryLocations || {});
        }
      } catch (error) {
        console.warn('Error fetching locations, using default data:', error);
        
        // Use default locations if API fails
        const defaultPopularLocations = {
          "Maseru Mall": [-29.3167, 27.4833],
          "Maseru Central": [-29.3100, 27.4780],
          "Roma": [-29.4500, 27.7333],
          "Mafeteng": [-29.8167, 27.2500],
          "Leribe": [-28.8667, 28.0500]
        };
        
        const defaultCategoryLocations = {
          "Shopping": {
            "Pioneer Mall": [-29.3150, 27.4820],
            "Maseru Mall": [-29.3167, 27.4833]
          },
          "Education": {
            "National University of Lesotho": [-29.4500, 27.7333],
            "Lesotho College of Education": [-29.3180, 27.4850]
          }
        };
        
        setLocations(defaultPopularLocations);
        setCategoryLocations(defaultCategoryLocations);
      } finally {
        setLoadingLocations(false);
      }
    };
    
    fetchLocations();
  }, []);

  const getCurrentLocation = () => {
    setLoading(true);
    setError(null);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = [position.coords.latitude, position.coords.longitude];
          console.log("Got current location:", coords);
          setCurrentLocation(coords);
          onLocationSelect(coords, 'Current Location');
          setUseCurrentLocation(true);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoading(false);
          setError('Unable to get your current location. Please select from the list or enter manually.');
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
        const coords = locations[inputValue];
        console.log("Selected predefined location:", inputValue, coords);
        onLocationSelect(coords, inputValue);
      } else {
        // For custom input, use geolocation API to get coordinates
        setLoading(true);
        
        // Try to geocode the address
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(inputValue)}`)
          .then(response => response.json())
          .then(data => {
            if (data && data.length > 0) {
              const coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
              console.log("Geocoded location:", inputValue, coords);
              onLocationSelect(coords, inputValue);
            } else {
              console.log("Location not found, using input as label only");
              // If geocoding fails, just use the input as a label
              onLocationSelect(null, inputValue);
            }
          })
          .catch(error => {
            console.error("Geocoding error:", error);
            // If geocoding fails, just use the input as a label
            onLocationSelect(null, inputValue);
          })
          .finally(() => {
            setLoading(false);
          });
      }
      setUseCurrentLocation(false);
    }
  };

  const handlePopularLocationSelect = (e) => {
    const location = e.target.value;
    if (location && locations[location]) {
      const coords = locations[location];
      console.log("Selected popular location:", location, coords);
      setSelectedOption(location);
      setInputValue(location);
      onLocationSelect(coords, location);
      setUseCurrentLocation(false);
    }
  };

  const handleCategoryLocationSelect = (e) => {
    const [category, location] = e.target.value.split('|');
    if (category && location && categoryLocations[category] && categoryLocations[category][location]) {
      const coords = categoryLocations[category][location];
      console.log("Selected category location:", location, coords);
      setSelectedOption(e.target.value);
      setInputValue(location);
      onLocationSelect(coords, location);
      setUseCurrentLocation(false);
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
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Set'}
        </button>
      </div>

      {/* Popular Locations */}
      {loadingLocations ? (
        <div className="text-center py-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-500 mt-1">Loading locations...</p>
        </div>
      ) : (
        <>
          {/* Popular Locations */}
          {Object.keys(locations).length > 0 && (
            <div>
              <label className="block text-sm text-slate-600 dark:text-slate-400 mb-1">
                Popular locations:
              </label>
              <select 
                className="input-field w-full"
                onChange={handlePopularLocationSelect}
                value={Object.keys(locations).includes(selectedOption) ? selectedOption : ""}
              >
                <option value="">Select a popular location</option>
                {Object.keys(locations).map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>
          )}

          {/* Locations by Category */}
          {Object.keys(categoryLocations).length > 0 && (
            <div>
              <label className="block text-sm text-slate-600 dark:text-slate-400 mb-1">
                Locations by category:
              </label>
              <select 
                className="input-field w-full"
                onChange={handleCategoryLocationSelect}
                value={selectedOption.includes('|') ? selectedOption : ""}
              >
                <option value="">Select by category</option>
                {Object.keys(categoryLocations).map(category => (
                  <optgroup key={category} label={category}>
                    {Object.keys(categoryLocations[category]).map(location => (
                      <option key={`${category}|${location}`} value={`${category}|${location}`}>
                        {location}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}
        </>
      )}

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
            ✓ Using your current location: {currentLocation[0].toFixed(4)}, {currentLocation[1].toFixed(4)}
          </p>
        </div>
      )}
    </div>
  );
}

export default EnhancedLocationSelector;