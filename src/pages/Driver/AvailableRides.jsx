import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAvailableRides, acceptRide } from "../../api/ride";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import logoImg from "../../assets/images/logo.png";

function AvailableRides() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acceptingRide, setAcceptingRide] = useState(null);
  const navigate = useNavigate();

  const fetchAvailableRides = async () => {
    try {
      setLoading(true);
      const res = await getAvailableRides();
      console.log("Available rides:", res.data);
      setRides(res.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching rides:", err);
      setError("Failed to load available rides. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailableRides();
    
    // Set up polling to refresh available rides
    const interval = setInterval(fetchAvailableRides, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const handleAcceptRide = async (rideId) => {
    try {
      setAcceptingRide(rideId);
      const response = await acceptRide(rideId);
      toast.success("Ride accepted successfully!");
      
      // Redirect to current ride page immediately
      navigate("/driver/current");
    } catch (err) {
      console.error("Error accepting ride:", err);
      toast.error("Failed to accept ride. Please try again.");
    } finally {
      setAcceptingRide(null);
    }
  };

  if (loading && rides.length === 0) {
    return (
      <DashboardLayout>
        <BackButton to="/driver" />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading available rides...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center mb-6">
          <img src={logoImg} alt="Palamakoloi" className="w-10 h-10 mr-3 rounded-xl shadow-lg" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Available Rides</h1>
        </div>
        
        <BackButton to="/driver" />
        
        {error && (
          <div className="bg-red-50 p-4 rounded-lg text-red-700 mb-4">
            <p className="flex items-center">
              <span className="mr-2">⚠️</span>
              {error}
            </p>
            <button 
              onClick={fetchAvailableRides}
              className="mt-2 text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}
        
        {!loading && rides.length === 0 ? (
          <div className="card p-8 text-center">
            <div className="text-6xl mb-4">🚗</div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              No Available Rides
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              There are no ride requests available at the moment. Check back in a few minutes or take a break!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={fetchAvailableRides}
                className="btn-primary"
              >
                Refresh
              </button>
              <button
                onClick={() => navigate('/driver/history')}
                className="btn-secondary"
              >
                View Ride History
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <p className="text-slate-600 dark:text-slate-400">
                Select a ride request to accept
              </p>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium">
                {rides.length} ride{rides.length !== 1 ? 's' : ''} available
              </span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {rides.map((ride) => (
                <div key={ride.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {ride.passenger?.name || "Passenger"}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {new Date(ride.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full text-xs font-medium">
                      Pending
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start">
                      <div className="w-8 flex-shrink-0 text-blue-600">
                        <span className="inline-block w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-center text-xs">A</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Pickup Location</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{ride.pickupLocation}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="w-8 flex-shrink-0 text-blue-600">
                        <span className="inline-block w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-center text-xs">B</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Dropoff Location</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{ride.dropoffLocation}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-700 pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Estimated Fare</p>
                      <p className="text-lg font-bold text-blue-600">M{ride.estimatedFare || "13+"}</p>
                      <p className="text-xs text-slate-500">Negotiable with passenger</p>
                    </div>
                    <button 
                      onClick={() => handleAcceptRide(ride.id)}
                      disabled={acceptingRide === ride.id}
                      className={`btn-primary ${acceptingRide === ride.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {acceptingRide === ride.id ? (
                        <span className="flex items-center">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Accepting...
                        </span>
                      ) : (
                        'Accept Ride'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-center mt-6">
              <button 
                onClick={fetchAvailableRides}
                className="btn-secondary"
              >
                Refresh Rides
              </button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default AvailableRides;