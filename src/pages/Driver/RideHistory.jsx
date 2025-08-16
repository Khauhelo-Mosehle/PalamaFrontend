import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRideHistory } from "../../api/ride";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import logoImg from "../../assets/images/logo.png";

function RideHistory() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchRideHistory = async () => {
    try {
      setLoading(true);
      const res = await getRideHistory();
      console.log("Driver ride history:", res.data);
      setRides(res.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching ride history:", err);
      setError("Failed to load ride history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRideHistory();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <BackButton to="/driver" />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading ride history...</p>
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Ride History</h1>
        </div>
        
        <BackButton to="/driver" />
        
        {error && (
          <div className="bg-red-50 p-4 rounded-lg text-red-700 mb-4">
            <p className="flex items-center">
              <span className="mr-2">⚠️</span>
              {error}
            </p>
            <button 
              onClick={fetchRideHistory}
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
              No Ride History
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              You haven't completed any rides yet. Accept a ride to get started!
            </p>
            <button
              onClick={() => navigate('/driver/rides')}
              className="btn-primary"
            >
              Find Available Rides
            </button>
          </div>
        ) : (
          <>
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                Your Completed Rides
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-3 text-sm font-medium text-slate-600 dark:text-slate-400">Date</th>
                      <th className="text-left py-3 text-sm font-medium text-slate-600 dark:text-slate-400">From</th>
                      <th className="text-left py-3 text-sm font-medium text-slate-600 dark:text-slate-400">To</th>
                      <th className="text-left py-3 text-sm font-medium text-slate-600 dark:text-slate-400">Passenger</th>
                      <th className="text-right py-3 text-sm font-medium text-slate-600 dark:text-slate-400">Fare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rides.map((ride) => (
                      <tr key={ride.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                          {new Date(ride.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                          {ride.pickupLocation}
                        </td>
                        <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                          {ride.dropoffLocation}
                        </td>
                        <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                          {ride.passenger?.name || "N/A"}
                        </td>
                        <td className="py-3 text-sm text-right font-medium text-blue-600">
                          {ride.fare ? `M${ride.fare}` : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="flex justify-center">
              <button 
                onClick={() => navigate('/driver/rides')}
                className="btn-primary"
              >
                Find Available Rides
              </button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default RideHistory;