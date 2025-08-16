import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { requestRide } from "../../api/ride";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";

function RequestRide() {
  const [loading, setLoading] = useState(false);
  const [pickupLocation, setPickupLocation] = useState(null);
  const [dropoffLocation, setDropoffLocation] = useState(null);
  const [notes, setNotes] = useState("");
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropoffMarkerRef = useRef(null);
  const navigate = useNavigate();

  // Initialize map on component mount
  useEffect(() => {
    // Wait for DOM to be ready
    const timer = setTimeout(() => {
      initMap();
    }, 500);
    
    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
    };
  }, []);
  
  const initMap = () => {
    // Check if Leaflet is available and map container exists
    if (!window.L || !mapRef.current) {
      console.error("Leaflet not loaded or map container not found");
      return;
    }

    try {
      // Create map instance
      const map = window.L.map(mapRef.current).setView([-29.3167, 27.4833], 13);
      
      // Add tile layer (map background)
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      
      // Store map instance in ref
      mapInstanceRef.current = map;
      setMapReady(true);
      
      // Get current location for pickup
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            
            // Set pickup location to current location
            const location = [latitude, longitude];
            setPickupLocation({
              coords: location,
              name: 'Current Location'
            });
            
            // Center map on current location
            map.setView(location, 14);
            
            // Add marker for current location after a short delay
            setTimeout(() => {
              try {
                // Create green icon for pickup marker
                const greenIcon = window.L.icon({
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
                  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  popupAnchor: [1, -34],
                  shadowSize: [41, 41]
                });
                
                // Add marker for current location
                const marker = window.L.marker(location, { icon: greenIcon })
                  .addTo(map)
                  .bindPopup('Your Current Location')
                  .openPopup();
                
                pickupMarkerRef.current = marker;
                
                // Reverse geocode to get location name
                fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
                  .then(response => response.json())
                  .then(data => {
                    setPickupLocation({
                      coords: location,
                      name: data.display_name || 'Current Location'
                    });
                  })
                  .catch(error => {
                    console.error("Error reverse geocoding:", error);
                  });
              } catch (err) {
                console.error("Error adding pickup marker:", err);
              }
            }, 1000);
          },
          (error) => {
            console.error("Error getting location:", error);
            toast.error("Unable to get your current location. Please enable location services.");
          }
        );
      }
      
      // Add click handler for dropoff selection
      map.on('click', handleMapClick);
    } catch (err) {
      console.error("Error initializing map:", err);
    }
  };

  // Handle map click for dropoff selection
  const handleMapClick = (e) => {
    if (!mapInstanceRef.current) return;
    
    try {
      // Get clicked coordinates
      const { lat, lng } = e.latlng;
      
      // Remove previous dropoff marker if exists
      if (dropoffMarkerRef.current) {
        mapInstanceRef.current.removeLayer(dropoffMarkerRef.current);
      }
      
      // Create red icon for dropoff marker
      const redIcon = window.L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });
      
      // Add new dropoff marker
      const marker = window.L.marker([lat, lng], { icon: redIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup('Dropoff Location')
        .openPopup();
      
      dropoffMarkerRef.current = marker;
      
      // Set dropoff location
      setDropoffLocation({
        coords: [lat, lng],
        name: `Dropoff Location (${lat.toFixed(6)}, ${lng.toFixed(6)})`
      });
      
      // Reverse geocode to get location name
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then(response => response.json())
        .then(data => {
          if (data.display_name) {
            setDropoffLocation({
              coords: [lat, lng],
              name: data.display_name
            });
            marker.bindPopup(`Dropoff: ${data.display_name}`).openPopup();
          }
        })
        .catch(error => {
          console.error("Error reverse geocoding:", error);
        });
      
      // If pickup location exists, fit map to show both markers
      if (pickupLocation && pickupLocation.coords) {
        const bounds = window.L.latLngBounds([
          pickupLocation.coords,
          [lat, lng]
        ]);
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    } catch (err) {
      console.error("Error handling map click:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pickupLocation || !pickupLocation.coords) {
      toast.error("Please wait for your current location to be detected");
      return;
    }

    if (!dropoffLocation || !dropoffLocation.coords) {
      toast.error("Please select a dropoff location by clicking on the map");
      return;
    }

    try {
      setLoading(true);

      const rideData = {
        pickupLat: pickupLocation.coords[0],
        pickupLng: pickupLocation.coords[1],
        pickupLocation: pickupLocation.name,
        dropoffLat: dropoffLocation.coords[0],
        dropoffLng: dropoffLocation.coords[1],
        dropoffLocation: dropoffLocation.name,
        notes
      };

      await requestRide(rideData);
      toast.success("Ride requested successfully!");
      navigate("/passenger/current");
    } catch (error) {
      console.error("Error requesting ride:", error);
      toast.error("Failed to request ride. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <BackButton to="/passenger" />
        
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Request a Ride</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Your current location will be used as pickup. Click on the map to select your dropoff location.
          </p>
        </div>
        
        <div className="card p-6">
          <form onSubmit={handleSubmit}>
            {/* Location display */}
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pickup Location (Current)</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {pickupLocation?.name || 'Detecting your location...'}
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Dropoff Location</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dropoffLocation?.name || 'Click on the map to select'}
                </p>
              </div>
            </div>
            
            {/* Map instructions */}
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                <strong>Tip:</strong> Click anywhere on the map to set your dropoff location.
              </p>
            </div>
            
            {/* Map */}
            <div className="mb-6">
              <div 
                id="map-container"
                ref={mapRef} 
                className="border border-slate-200 dark:border-slate-700 rounded-lg"
                style={{ height: '400px', width: '100%' }}
              >
                {!mapReady && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-slate-600 dark:text-slate-400">Loading map...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Notes */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any special instructions for the driver"
                className="input-field w-full"
                rows={3}
              ></textarea>
            </div>
            
            {/* Fare Estimate */}
            {pickupLocation && dropoffLocation && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Fare Estimate</h3>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Distance: {calculateDistance(pickupLocation.coords, dropoffLocation.coords).toFixed(2)} km
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Estimated time: {calculateEta(pickupLocation.coords, dropoffLocation.coords)} minutes
                    </p>
                  </div>
                  <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    M{calculateFare(pickupLocation.coords, dropoffLocation.coords).toFixed(2)}
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                  * Final fare may vary based on actual distance and time
                </p>
              </div>
            )}
            
            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="btn-primary py-2 px-6"
                disabled={loading || !pickupLocation || !dropoffLocation}
              >
                {loading ? (
                  <span className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Requesting...
                  </span>
                ) : (
                  "Request Ride"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Helper function to calculate distance
function calculateDistance(point1, point2) {
  const lat1 = point1[0];
  const lon1 = point1[1];
  const lat2 = point2[0];
  const lon2 = point2[1];
  
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
}

function deg2rad(deg) {
  return deg * (Math.PI/180);
}

// Helper function to calculate ETA
function calculateEta(point1, point2) {
  const distance = calculateDistance(point1, point2);
  // Assume average speed of 40 km/h
  return Math.round(distance * 60 / 40);
}

// Helper function to calculate fare
function calculateFare(point1, point2) {
  const distance = calculateDistance(point1, point2);
  // Base fare + distance fare
  return 10 + (distance * 5);
}

export default RequestRide;