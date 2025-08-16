import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import AuthContext from "../../context/AuthContext";
import { getAvailableRides, getRideHistory } from "../../api/ride";
import { SimplePieChart, SimpleLineChart } from "../../components/SimpleCharts";
import theme from "../../styles/theme";

function DriverDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    availableRides: 0,
    completedRides: 0,
    totalEarnings: 0,
    rating: 0
  });
  const [chartData, setChartData] = useState({
    ridesByStatus: null,
    ridesOverTime: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch available rides
        const availableRes = await getAvailableRides();
        const availableRides = availableRes.data || [];
        
        // Fetch ride history
        const historyRes = await getRideHistory();
        const rideHistory = historyRes.data || [];
        
        // Calculate stats
        const completedRides = rideHistory.filter(ride => ride.status === 'completed');
        const totalEarnings = completedRides.reduce((sum, ride) => sum + (ride.fare || 0), 0);
        
        // Use actual rating from user data if available, otherwise default to 0
        const rating = user?.rating || user?.user?.rating || 0;
        
        setStats({
          availableRides: availableRides.length,
          completedRides: completedRides.length,
          totalEarnings,
          rating
        });
        
        // Prepare chart data from actual ride data
        const pendingRides = rideHistory.filter(ride => ride.status === 'pending').length;
        const acceptedRides = rideHistory.filter(ride => ride.status === 'accepted').length;
        const completedRidesCount = completedRides.length;
        const cancelledRides = rideHistory.filter(ride => ride.status === 'cancelled').length;
        
        // Get actual monthly data if available, otherwise use empty arrays
        const monthlyData = Array(12).fill(0);
        
        // Populate with actual data if available
        if (rideHistory.length > 0) {
          rideHistory.forEach(ride => {
            if (ride.createdAt) {
              const month = new Date(ride.createdAt).getMonth();
              monthlyData[month]++;
            }
          });
        }
        
        setChartData({
          ridesByStatus: [completedRidesCount, pendingRides, cancelledRides, acceptedRides],
          ridesOverTime: monthlyData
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
          Driver Dashboard
        </h1>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Available Rides</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.availableRides}</div>
              <div className="ml-auto p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <button 
              onClick={() => navigate('/driver/rides')}
              className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View available rides →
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
            <button 
              onClick={() => navigate('/driver/history')}
              className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View ride history →
            </button>
          </div>
          
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Total Earnings</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">M{stats.totalEarnings}</div>
              <div className="ml-auto p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Based on {stats.completedRides} completed rides
            </p>
          </div>
          
          <div className="card p-6">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-2">Your Rating</h3>
            <div className="flex items-center">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.rating ? stats.rating.toFixed(1) : "0.0"}</div>
              <div className="ml-2 flex">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${i < Math.round(stats.rating) ? 'text-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <div className="ml-auto p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Based on passenger ratings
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
            <SimpleLineChart 
              data={chartData.ridesOverTime} 
              labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
              title="Rides Over Time"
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
              onClick={() => navigate('/driver/rides')}
              className="btn-primary py-3 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              View Available Rides
            </button>
            <button
              onClick={() => navigate('/driver/current')}
              className="btn-primary py-3 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Current Ride
            </button>
            <button
              onClick={() => navigate('/driver/history')}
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

export default DriverDashboard;