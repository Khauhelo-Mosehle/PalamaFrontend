import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import { toast } from "react-toastify";
import { getAllUsers, toggleUserStatus, updateUser, deleteUser } from "../../api/user";

function ManageDrivers() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [editingDriver, setEditingDriver] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [filter, setFilter] = useState("all");

  const fetchDrivers = async () => {
    try {
      const res = await getAllUsers();
      const driverUsers = res.data.filter(user => user.role === "driver");
      setDrivers(driverUsers);
    } catch {
      toast.error("Failed to load drivers.");
    }
  };

  const toggleActivation = async (id, currentStatus) => {
    try {
      await toggleUserStatus(id, !currentStatus);
      toast.success("Driver status updated.");
      fetchDrivers();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleEdit = (driver) => {
    setEditingDriver(driver.id);
    setEditForm({
      name: driver.name,
      email: driver.email,
      vehicleType: driver.vehicleType || '',
      vehicleModel: driver.vehicleModel || '',
      vehiclePlate: driver.vehiclePlate || ''
    });
  };

  const handleSave = async (id) => {
    try {
      await updateUser(id, editForm);
      toast.success("Driver updated successfully!");
      setEditingDriver(null);
      fetchDrivers();
      
      setTimeout(() => {
        toast.info("💡 View all users or check ride statistics", { autoClose: 4000 });
      }, 1500);
    } catch {
      toast.error("Failed to update driver.");
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete driver ${name}?`)) {
      try {
        await deleteUser(id);
        toast.success("Driver deleted successfully!");
        fetchDrivers();
      } catch {
        toast.error("Failed to delete driver.");
      }
    }
  };

  const filteredDrivers = drivers.filter(driver => {
    if (filter === "active") return driver.isActive;
    if (filter === "inactive") return !driver.isActive;
    return true;
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <BackButton to="/admin" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Manage Drivers</h1>
          
          {/* Filter Buttons */}
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                filter === "all" 
                  ? "bg-blue-600 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              All ({drivers.length})
            </button>
            <button
              onClick={() => setFilter("active")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                filter === "active" 
                  ? "bg-green-600 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Active ({drivers.filter(d => d.isActive).length})
            </button>
            <button
              onClick={() => setFilter("inactive")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                filter === "inactive" 
                  ? "bg-red-600 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Inactive ({drivers.filter(d => !d.isActive).length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDrivers.map((driver) => (
            <div key={driver.id} className="bg-white rounded-lg shadow-md p-6 space-y-4">
              {editingDriver === driver.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Driver Name"
                  />
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Email"
                  />
                  <select
                    value={editForm.vehicleType}
                    onChange={(e) => setEditForm({...editForm, vehicleType: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Vehicle Type</option>
                    <option value="sedan">Sedan</option>
                    <option value="suv">SUV</option>
                    <option value="hatchback">Hatchback</option>
                    <option value="pickup">Pickup</option>
                  </select>
                  <input
                    type="text"
                    value={editForm.vehicleModel}
                    onChange={(e) => setEditForm({...editForm, vehicleModel: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Vehicle Model (e.g., Toyota Corolla)"
                  />
                  <input
                    type="text"
                    value={editForm.vehiclePlate}
                    onChange={(e) => setEditForm({...editForm, vehiclePlate: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="License Plate"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSave(driver.id)}
                      className="btn-success text-sm"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditingDriver(null)}
                      className="btn-secondary text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-lg">
                        🚗
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{driver.name}</h3>
                      <p className="text-sm text-gray-600">{driver.email}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      driver.isActive 
                        ? "bg-green-100 text-green-800" 
                        : "bg-red-100 text-red-800"
                    }`}>
                      {driver.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-medium text-gray-600">Vehicle Type:</span>
                        <p className="capitalize">{driver.vehicleType || "Not set"}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">Model:</span>
                        <p>{driver.vehicleModel || "Not set"}</p>
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">License Plate:</span>
                      <p>{driver.vehiclePlate || "Not set"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Joined:</span>
                      <p>{new Date(driver.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={() => handleEdit(driver)}
                      className="btn-primary text-sm"
                    >
                      Edit Details
                    </button>
                    
                    <button
                      onClick={() => toggleActivation(driver.id, driver.isActive)}
                      className={`text-sm px-3 py-1 rounded-md transition-colors ${
                        driver.isActive 
                          ? "bg-yellow-600 hover:bg-yellow-700 text-white" 
                          : "bg-green-600 hover:bg-green-700 text-white"
                      }`}
                    >
                      {driver.isActive ? "Deactivate" : "Activate"}
                    </button>
                    
                    <button
                      onClick={() => handleDelete(driver.id, driver.name)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-sm transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        
        {filteredDrivers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚗</div>
            <p className="text-gray-500 text-lg mb-4">
              {filter === "all" ? "No drivers found." : `No ${filter} drivers found.`}
            </p>
            <button
              onClick={() => navigate('/admin/add-driver')}
              className="btn-primary"
            >
              Add New Driver
            </button>
          </div>
        )}
        
        {/* Quick Actions */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={() => navigate('/admin/add-driver')}
              className="p-3 bg-white rounded-md hover:bg-blue-50 transition-colors text-left"
            >
              <div className="font-medium text-blue-700">➕ Add Driver</div>
              <div className="text-sm text-gray-600">Register new driver</div>
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="p-3 bg-white rounded-md hover:bg-blue-50 transition-colors text-left"
            >
              <div className="font-medium text-blue-700">👥 All Users</div>
              <div className="text-sm text-gray-600">Manage all users</div>
            </button>
            <button
              onClick={() => navigate('/admin/rides')}
              className="p-3 bg-white rounded-md hover:bg-blue-50 transition-colors text-left"
            >
              <div className="font-medium text-blue-700">🚗 View Rides</div>
              <div className="text-sm text-gray-600">Monitor ride activity</div>
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="p-3 bg-white rounded-md hover:bg-blue-50 transition-colors text-left"
            >
              <div className="font-medium text-blue-700">🏠 Dashboard</div>
              <div className="text-sm text-gray-600">Back to overview</div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ManageDrivers;