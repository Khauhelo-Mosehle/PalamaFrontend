import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { RidesByStatusChart, RidesOverTimeChart, PopularLocationsChart } from "../../components/charts/RideStatistics";
import { getRideStatsByStatus, getRideStatsOverTime, getPopularLocations, getDriverStats, getPassengerStats, getRevenueStats } from "../../api/stats";

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    ridesByStatus: null,
    ridesOverTime: null,
    popularLocations: null,
    driverStats: null,
    passengerStats: null,
    revenueStats: null
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch all stats in parallel
        const [
          ridesByStatusRes,
          ridesOverTimeRes,
          popularLocationsRes,
          driverStatsRes,
          passengerStatsRes,
          revenueStatsRes
        ] = await Promise.all([
          getRideStatsByStatus(),
          getRideStatsOverTime(),
          getPopularLocations(),
          getDriverStats(),
          getPassengerStats(),
          getRevenueStats()
        ]);
        
        setStats({
          ridesByStatus: ridesByStatusRes.data,
          ridesOverTime: ridesOverTimeRes.data,
          popularLocations: popularLocationsRes.data,
          driverStats: driverStatsRes.data,
          passengerStats: passengerStatsRes.data,
          revenueStats: revenueStatsRes.data
        });
        
        setError(null);
      } catch (err) {
        console.error("Error fetching stats:", err);
        setError("Failed to load dashboard statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">
          Admin Dashboard
        </h1>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500">
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 btn-secondary"
            >
              Refresh Dashboard
            </button>
          </div>
        ) : (
          <>
            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Rides</h3>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                  {stats.ridesByStatus?.total || 0}
                </p>
                <div className="mt-1 text-sm text-green-600">
                  <span className="font-medium">+{stats.ridesByStatus?.growth || 0}%</span> from last month
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Drivers</h3>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                  {stats.driverStats?.activeDrivers || 0}
                </p>
                <div className="mt-1 text-sm text-green-600">
                  <span className="font-medium">+{stats.driverStats?.growth || 0}%</span> from last month
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Passengers</h3>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                  {stats.passengerStats?.activePassengers || 0}
                </p>
                <div className="mt-1 text-sm text-green-600">
                  <span className="font-medium">+{stats.passengerStats?.growth || 0}%</span> from last month
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Revenue</h3>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                  M{stats.revenueStats?.total || 0}
                </p>
                <div className="mt-1 text-sm text-green-600">
                  <span className="font-medium">+{stats.revenueStats?.growth || 0}%</span> from last month
                </div>
              </div>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <RidesByStatusChart data={stats.ridesByStatus?.data} />
              </div>
              
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <RidesOverTimeChart data={stats.ridesOverTime} />
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 mb-8">
              <PopularLocationsChart data={stats.popularLocations} />
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Link to="/admin/manage-drivers" className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">Manage Drivers</h3>
                <p className="text-slate-600 dark:text-slate-400">View, approve, and manage driver accounts</p>
              </Link>
              
              <Link to="/admin/rides" className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">Manage Rides</h3>
                <p className="text-slate-600 dark:text-slate-400">View and manage all ride requests and history</p>
              </Link>
              
              <Link to="/admin/testimonials" className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">Testimonials</h3>
                <p className="text-slate-600 dark:text-slate-400">Review and approve user testimonials</p>
              </Link>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;