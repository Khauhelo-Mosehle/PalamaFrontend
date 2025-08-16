import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getActiveRide } from "../../api/ride";
import { updatePassengerLocation, getDriverLocation } from "../../api/location";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import PersistentMap from "../../components/PersistentMap";
import logoImg from "../../assets/images/logo.png";
import NotificationContext from "../../context/NotificationContext";

function ActiveRide() {
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previousStatus, setPreviousStatus] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const navigate = useNavigate();
  const { addPassengerNotification } = useContext(NotificationContext);
  const [refreshInterval, setRefreshInterval] = useState(null);

  const fetchActiveRide = async () => {
    try {
      setLoading(true);
      const res = await getActiveRide();
      console.log("Active ride data:", res.data);
      
      // Check if status changed from pending to accepted
      if (previousStatus === 'pending' && res.data?.status === 'accepted') {
        addPassengerNotification(res.data);
        toast.success("🎉 A driver has accepted your ride request!");
      }
      
      // Update previous status
      setPreviousStatus(res.data?.status);
      setRide(res.data);
      setError(null);
      
      // Get driver location if ride is accepted
      if (res.data && res.data.id && res.data.status === 'accepted') {
        try {
          const driverRes = await getDriverLocation(res.data.id);
          if (driverRes.data && driverRes.data.location) {
            setDriverLocation([
              driverRes.data.location.lat,
              driverRes.data.location.lng
            ]);
          }
        } catch (err) {
          console.error("Error fetching driver location:", err);
        }
      }
    } catch (err) {
      console.error("Error fetching active ride:", err);
      setError(err.response?.status === 404 ? 'no_ride' : 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveRide();
    
    // Get and track current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [
            position.coords.latitude,
            position.coords.longitude
          ];
          setCurrentLocation(location);
          
          // Update passenger location in backend if ride exists
          if (ride && ride.id) {
            updatePassengerLocation(ride.id, location).catch(err => {
              console.error("Error updating passenger location:", err);
            });
          }
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
      
      // Watch position for real-time updates
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const location = [
            position.coords.latitude,
            position.coords.longitude
          ];
          setCurrentLocation(location);
          
          // Update passenger location in backend if ride exists
          if (ride && ride.id) {
            updatePassengerLocation(ride.id, location).catch(err => {
              console.error("Error updating passenger location:", err);
            });
          }
        },
        (error) => {
          console.error("Error watching location:", error);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
      
      // Set up polling for ride status and driver location updates
      const interval = setInterval(fetchActiveRide, 10000); // Check every 10 seconds
      setRefreshInterval(interval);
      
      return () => {
        clearInterval(interval);
        navigator.geolocation.clearWatch(watchId);
      };
    }
    
    // Set up polling for ride status updates if geolocation is not available
    const interval = setInterval(fetchActiveRide, 10000);
    setRefreshInterval(interval);
    
    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, [ride?.id]);

  // Extract pickup coordinates from ride data
  const getPickupCoords = () => {
    if (!ride) return null;
    
    // Try to get coordinates from different possible formats
    if (ride.pickupLat !== undefined && ride.pickupLng !== undefined) {
      return [parseFloat(ride.pickupLat), parseFloat(ride.pickupLng)];
    }
    
    if (ride.pickupCoords) {
      return ride.pickupCoords;
    }
    
    return null;
  };
  
  // Extract dropoff coordinates from ride data
  const getDropoffCoords = () => {
    if (!ride) return null;
    
    // Try to get coordinates from different possible formats
    if (ride.dropoffLat !== undefined && ride.dropoffLng !== undefined) {
      return [parseFloat(ride.dropoffLat), parseFloat(ride.dropoffLng)];
    }
    
    if (ride.dropoffCoords) {
      return ride.dropoffCoords;
    }
    
    return null;
  };

  const getStatusDisplay = () => {
    if (!ride || !ride.status) return null;
    
    switch(ride.status) {
      case 'pending':
        return (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Waiting for a driver to accept your ride request...
                </p>
              </div>
            </div>
          </div>
        );
      case 'accepted':
        return (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">
                  Your ride has been accepted! The driver is on the way.
                </p>
              </div>
            </div>
          </div>
        );
      case 'completed':
        return (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  Your ride has been completed. Thank you for using Palamakoloi!
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading && !ride) {
    return (
      <DashboardLayout>
        <BackButton to="/passenger" />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading your ride...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error === 'no_ride') {
    return (
      <DashboardLayout>
        <BackButton to="/passenger" />
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 text-center">
            <div className="text-6xl mb-4">🚗</div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              No Active Ride
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              You don't have any active rides at the moment. Ready to request a new ride?
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/passenger/request')}
                className="btn-primary"
              >
                Request a Ride
              </button>
              <button
                onClick={() => navigate('/passenger/history')}
                className="btn-secondary"
              >
                View Ride History
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <BackButton to="/passenger" />
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Unable to Load Ride
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              We're having trouble loading your ride information. Please try again.
            </p>
            <button
              onClick={fetchActiveRide}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const pickupCoords = getPickupCoords();
  const dropoffCoords = getDropoffCoords();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center mb-6">
          <img src={logoImg} alt="Palamakoloi" className="w-10 h-10 mr-3 rounded-xl shadow-lg" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Current Ride</h1>
        </div>
        
        <BackButton to="/passenger" />
        
        {getStatusDisplay()}
        
        {/* Map Display */}
        <div className="card p-6">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Ride Location</h3>
          <div className="h-80 rounded-lg overflow-hidden">
            <PersistentMap 
              pickup={pickupCoords}
              dropoff={dropoffCoords}
              driverLocation={driverLocation}
              passengerLocation={currentLocation}
              userType="passenger"
            />
          </div>
        </div>
        
        <div className="card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Ride Details */}
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Ride Details</h3>
                
                <div className="space-y-3">
                  <div className="flex items-start">
                    <div className="w-8 flex-shrink-0 text-blue-600">
                      <span className="inline-block w-6 h-6 rounded-full bg-blue-100 text-center text-xs">A</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Pickup Location</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {ride?.pickupLocation || "Not specified"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="w-8 flex-shrink-0 text-blue-600">
                      <span className="inline-block w-6 h-6 rounded-full bg-blue-100 text-center text-xs">B</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Drop-off Location</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {ride?.dropoffLocation || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Status */}
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Status</p>
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                  ride?.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  ride?.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                }`}>
                  {ride?.status ? ride.status.charAt(0).toUpperCase() + ride.status.slice(1) : "Unknown"}
                </span>
              </div>
              
              {/* Driver Info */}
              {ride?.status === 'accepted' && ride?.driver && (
                <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                  <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">Driver Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="text-slate-600 dark:text-slate-400">Name: </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{ride.driver.name}</span>
                    </p>
                    {ride.driver.phone && (
                      <p className="text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Phone: </span>
                        <span className="font-medium text-slate-900 dark:text-slate-100">{ride.driver.phone}</span>
                      </p>
                    )}
                    {ride.driver.rating && (
                      <p className="text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Rating: </span>
                        <span className="font-medium text-yellow-500">{ride.driver.rating} ★</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Estimated Fare */}
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Estimated Fare</p>
                <p className="text-lg font-bold text-blue-600">
                  {ride?.fare ? `M${ride.fare}` : "Negotiable"}
                </p>
                <p className="text-xs text-slate-500">Final price negotiable with driver</p>
              </div>
            </div>
            
            {/* Ride Status Info */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-3">Ride Status</h4>
              
              {ride?.status === 'pending' && (
                <div className="space-y-2 text-slate-700 dark:text-slate-300">
                  <p>Your ride request is waiting for a driver to accept.</p>
                  <p>This usually takes 1-5 minutes.</p>
                  <p>You'll be notified when a driver accepts your request.</p>
                  <p>The map shows your pickup location (green marker) and your current location (red marker).</p>
                </div>
              )}
              
              {ride?.status === 'accepted' && (
                <div className="space-y-2 text-slate-700 dark:text-slate-300">
                  <p>A driver has accepted your ride and is on the way.</p>
                  <p>The map shows:</p>
                  <ul className="list-disc list-inside ml-2">
                    <li>Your pickup location (green marker)</li>
                    <li>Your current location (red marker)</li>
                    <li>Driver's location (blue marker)</li>
                  </ul>
                  <p>You can contact the driver using the phone number provided.</p>
                  <p>Please be ready at the pickup location.</p>
                </div>
              )}
              
              {ride?.status === 'completed' && (
                <div className="space-y-2 text-slate-700 dark:text-slate-300">
                  <p>Your ride has been completed.</p>
                  <p>Thank you for using Palamakoloi!</p>
                  <p>You can request a new ride from the dashboard.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={fetchActiveRide}
            className="btn-secondary flex-1"
          >
            Refresh Status
          </button>
          
          <button
            onClick={() => navigate('/passenger')}
            className="btn-primary flex-1"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ActiveRide;