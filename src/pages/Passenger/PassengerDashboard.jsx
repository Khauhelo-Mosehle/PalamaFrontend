import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import AuthContext from "../../context/AuthContext";
import { getActiveRide, getRideHistory } from "../../api/ride";
import { SimplePieChart, SimpleBarChart } from "../../components/SimpleCharts";
import theme from "../../styles/theme";

function PassengerDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRides: 0,
    activeRide: null,
    completedRides: 0,
    cancelledRides: 0
  });
  const [chartData, setChartData] = useState({
    ridesByStatus: null,
    popularLocations: null,
    locationLabels: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch active ride
        const activeRideRes = await getActiveRide();
        const activeRide = activeRideRes.data;
        
        // Fetch ride history
        const historyRes = await getRideHistory();
        const rideHistory = historyRes.data || [];
        
        // Calculate stats
        const completedRides = rideHistory.filter(ride => ride.status === 'completed');
        const cancelledRides = rideHistory.filter(ride => ride.status === 'cancelled');
        
        setStats({
          totalRides: rideHistory.length,
          activeRide,
          completedRides: completedRides.length,
          cancelledRides: cancelledRides.length
        });
        
        // Prepare chart data
        const pendingRides = rideHistory.filter(ride => ride.status === 'pending').length;
        const acceptedRides = rideHistory.filter(ride => ride.status === 'accepted').length;
        const completedRidesCount = completedRides.length;
        const cancelledRidesCount = cancelledRides.length;
        
        // Extract location data for visualization
        const pickupLocations = {};
        const dropoffLocations = {};
        
        rideHistory.forEach(ride => {
          if (ride.pickupLocation) {
            pickupLocations[ride.pickupLocation] = (pickupLocations[ride.pickupLocation] || 0) + 1;
          }
          if (ride.dropoffLocation) {
            dropoffLocations[ride.dropoffLocation] = (dropoffLocations[ride.dropoffLocation] || 0) + 1;
          }
        });
        
        // Get top 5 locations
        const topPickupLocations = Object.entries(pickupLocations)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
          
        const topDropoffLocations = Object.entries(dropoffLocations)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
        
        // Combine locations for chart
        const allLocations = [...new Set([...topPickupLocations.map(item => item[0]), ...topDropoffLocations.map(item => item[0])])];
        
        const pickupData = allLocations.map(location => {
          const found = topPickupLocations.find(item => item[0] === location);
          return found ? found[1] : 0;
        });
        
        setChartData({
          ridesByStatus: [completedRidesCount, pendingRides, cancelledRidesCount, acceptedRides],
          popularLocations: pickupData,
          locationLabels: allLocations.length > 0 ? allLocations : ['Maseru Mall', 'Maseru Central', 'Roma', 'Mafeteng', 'Leribe']
        });
        
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">
          Passenger Dashboard
        </h1>
        
        {/* Active Ride Alert */}
        {stats.activeRide && (
          <div className="bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500 p-4 mb-6 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  You have an active ride. Status: <span className="font-semibold">{stats.activeRide.status}</span>
                </p>
                <div className="mt-2">
                  <button
                    onClick={() => navigate('/passenger/current')}
                    className="text-sm font-medium text-blue-700 dark:text-blue-300 hover:text-blue-600 dark:hover:text-blue-200"
                  >
                    View details →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Total Rides</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.totalRides}</div>
              <div className="ml-auto p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <button 
              onClick={() => navigate('/passenger/history')}
              className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View ride history →
            </button>
          </div>
          
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Completed Rides</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.completedRides}</div>
              <div className="ml-auto p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {stats.completedRides > 0 && stats.totalRides > 0
                ? `${((stats.completedRides / stats.totalRides) * 100).toFixed(0)}% completion rate` 
                : 'No completed rides yet'}
            </p>
          </div>
          
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Cancelled Rides</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.cancelledRides}</div>
              <div className="ml-auto p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {stats.cancelledRides > 0 && stats.totalRides > 0
                ? `${((stats.cancelledRides / stats.totalRides) * 100).toFixed(0)}% cancellation rate` 
                : 'No cancelled rides'}
            </p>
          </div>
        </div>
        
        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card p-6">
            <SimplePieChart 
              data={chartData.ridesByStatus} 
              labels={['Completed', 'Pending', 'Cancelled', 'Accepted']}
              title="Rides by Status"
            />
          </div>
          <div className="card p-6">
            <SimpleBarChart 
              data={chartData.popularLocations} 
              labels={chartData.locationLabels}
              title="Popular Locations"
            />
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/passenger/request')}
              className="btn-primary py-3 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Request a Ride
            </button>
            <button
              onClick={() => navigate('/passenger/current')}
              className="btn-primary py-3 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Current Ride
            </button>
            <button
              onClick={() => navigate('/passenger/history')}
              className="btn-primary py-3 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Ride History
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default PassengerDashboard;