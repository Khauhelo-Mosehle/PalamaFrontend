import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActiveRide, completeRide } from "../../api/ride";
import { updateDriverLocation, getPassengerLocation } from "../../api/location";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import PersistentMap from "../../components/PersistentMap";
import logoImg from "../../assets/images/logo.png";

function AcceptedRide() {
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [passengerLocation, setPassengerLocation] = useState(null);
  const navigate = useNavigate();

  const fetchAcceptedRide = async () => {
    try {
      setLoading(true);
      const res = await getActiveRide();
      console.log("Driver's active ride:", res.data);
      setRide(res.data);
      setError(null);
      
      // Get passenger location if ride exists
      if (res.data && res.data.id) {
        try {
          const passengerRes = await getPassengerLocation(res.data.id);
          if (passengerRes.data && passengerRes.data.location) {
            setPassengerLocation([
              passengerRes.data.location.lat,
              passengerRes.data.location.lng
            ]);
          }
        } catch (err) {
          console.error("Error fetching passenger location:", err);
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
    fetchAcceptedRide();
    
    // Set up polling for ride updates
    const rideInterval = setInterval(fetchAcceptedRide, 10000);
    
    // Get and track current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [
            position.coords.latitude,
            position.coords.longitude
          ];
          setCurrentLocation(location);
          
          // Update driver location in backend if ride exists
          if (ride && ride.id) {
            updateDriverLocation(ride.id, location).catch(err => {
              console.error("Error updating driver location:", err);
            });
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Unable to get your current location. Navigation may be limited.");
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
          
          // Update driver location in backend if ride exists
          if (ride && ride.id) {
            updateDriverLocation(ride.id, location).catch(err => {
              console.error("Error updating driver location:", err);
            });
          }
        },
        (error) => {
          console.error("Error watching location:", error);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
      
      return () => {
        clearInterval(rideInterval);
        navigator.geolocation.clearWatch(watchId);
      };
    }
    
    return () => clearInterval(rideInterval);
  }, [ride?.id]);

  const handleCompleteRide = async () => {
    if (!ride || !ride.id) {
      toast.error("No active ride to complete");
      return;
    }

    try {
      setCompleting(true);
      await completeRide(ride.id);
      toast.success("Ride completed successfully!");
      navigate("/driver");
    } catch (err) {
      console.error("Error completing ride:", err);
      toast.error("Failed to complete ride. Please try again.");
    } finally {
      setCompleting(false);
    }
  };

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

  if (loading) {
    return (
      <DashboardLayout>
        <BackButton to="/driver" />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading your current ride...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error === 'no_ride') {
    return (
      <DashboardLayout>
        <BackButton to="/driver" />
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 text-center">
            <div className="text-6xl mb-4">🚗</div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              No Active Ride
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              You don't have any active rides at the moment. Check available rides to accept a new one.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/driver/rides')}
                className="btn-primary"
              >
                Find Available Rides
              </button>
              <button
                onClick={() => navigate('/driver/history')}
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
        <BackButton to="/driver" />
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
              onClick={fetchAcceptedRide}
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
        
        <BackButton to="/driver" />
        
        {/* Status Banner */}
        <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">
                You've accepted this ride. Use the map below to navigate to the pickup location.
              </p>
            </div>
          </div>
        </div>
        
        {/* Navigation Map */}
        <div className="card p-6">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Navigation to Pickup</h3>
          <div className="h-96 rounded-lg overflow-hidden">
            <PersistentMap 
              pickup={pickupCoords}
              dropoff={dropoffCoords}
              driverLocation={currentLocation}
              passengerLocation={passengerLocation}
              userType="driver"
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
                        {ride?.pickupLocation || (pickupCoords ? `${pickupCoords[0].toFixed(4)}, ${pickupCoords[1].toFixed(4)}` : "Not specified")}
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
                <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {ride?.status || "Accepted"}
                </span>
              </div>
              
              {/* Passenger Info */}
              {ride?.passenger && (
                <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                  <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">Passenger Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="text-slate-600 dark:text-slate-400">Name: </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{ride.passenger.name}</span>
                    </p>
                    {ride.passenger.phone && (
                      <p className="text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Phone: </span>
                        <span className="font-medium text-slate-900 dark:text-slate-100">{ride.passenger.phone}</span>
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
                <p className="text-xs text-slate-500">Discuss with passenger</p>
              </div>
            </div>
            
            {/* Navigation Instructions */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-3">Navigation Instructions</h4>
              <ol className="list-decimal list-inside space-y-2 text-slate-700 dark:text-slate-300">
                <li>Follow the route on the map to reach the pickup location</li>
                <li>The map shows your location (blue marker) and the pickup location (green marker)</li>
                <li>The passenger's current location is shown with a red marker if available</li>
                <li>Click "Open detailed directions" for turn-by-turn navigation</li>
                <li>Contact the passenger when you're close to the pickup point</li>
                <li>Once the passenger is in your vehicle, drive to the drop-off location</li>
                <li>After reaching the destination, click "Complete Ride"</li>
              </ol>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={fetchAcceptedRide}
            className="btn-secondary flex-1"
          >
            Refresh Status
          </button>
          
          <button
            onClick={handleCompleteRide}
            disabled={completing}
            className="btn-primary flex-1"
          >
            {completing ? (
              <span className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Completing...
              </span>
            ) : (
              'Complete Ride'
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AcceptedRide;