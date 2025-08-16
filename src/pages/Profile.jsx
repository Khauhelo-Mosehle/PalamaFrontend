import React, { useState, useContext } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import BackButton from "../components/BackButton";
import AuthContext from "../context/AuthContext";
import { updateProfile } from "../api/user";

function Profile() {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.user?.name || "",
    email: user?.user?.email || "",
    vehicleType: user?.user?.vehicleType || "",
    vehicleModel: user?.user?.vehicleModel || "",
    vehiclePlate: user?.user?.vehiclePlate || ""
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await updateProfile(formData);
      const updatedUser = { ...user, user: { ...user.user, ...response.data } };
      login(updatedUser);
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      
      setTimeout(() => {
        const role = user?.user?.role;
        if (role === 'admin') {
          toast.info("💡 Manage users or check rides from your dashboard", { autoClose: 5000 });
        } else if (role === 'driver') {
          toast.info("💡 Ready to accept rides? Check available rides!", { autoClose: 5000 });
        } else if (role === 'passenger') {
          toast.info("💡 Profile updated! Ready to request your next ride?", { autoClose: 5000 });
        }
      }, 1000);
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.user?.name || "",
      email: user?.user?.email || "",
      vehicleType: user?.user?.vehicleType || "",
      vehicleModel: user?.user?.vehicleModel || "",
      vehiclePlate: user?.user?.vehiclePlate || ""
    });
    setIsEditing(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <BackButton to={`/${user?.user?.role}`} />
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Profile Settings</h1>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Profile Picture Placeholder */}
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-300 font-bold text-2xl">
                    {user?.user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="input-field disabled:opacity-50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="input-field disabled:opacity-50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <input
                  type="text"
                  value={user?.user?.role || ""}
                  disabled
                  className="input-field disabled:opacity-50 capitalize"
                />
              </div>

              {/* Vehicle Information (for drivers) */}
              {user?.user?.role === "driver" && (
                <>
                  <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-4">Vehicle Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Vehicle Type
                      </label>
                      <select
                        name="vehicleType"
                        value={formData.vehicleType}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      >
                        <option value="">Select Type</option>
                        <option value="sedan">Sedan</option>
                        <option value="suv">SUV</option>
                        <option value="hatchback">Hatchback</option>
                        <option value="pickup">Pickup</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Vehicle Model
                      </label>
                      <input
                        type="text"
                        name="vehicleModel"
                        value={formData.vehicleModel}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        placeholder="e.g., Toyota Corolla"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      License Plate
                    </label>
                    <input
                      type="text"
                      name="vehiclePlate"
                      value={formData.vehiclePlate}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="e.g., ABC 123"
                    />
                  </div>
                </>
              )}

              {/* Action Buttons */}
              {isEditing ? (
                <div className="flex space-x-4 pt-6">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 pt-6">
                  <button
                    onClick={() => navigate(`/${user?.user?.role}`)}
                    className="btn-primary"
                  >
                    Back to Dashboard
                  </button>
                  {user?.user?.role === 'passenger' && (
                    <button
                      onClick={() => navigate('/passenger/request')}
                      className="btn-success"
                    >
                      Request a Ride
                    </button>
                  )}
                  {user?.user?.role === 'driver' && (
                    <button
                      onClick={() => navigate('/driver/rides')}
                      className="btn-success"
                    >
                      View Available Rides
                    </button>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Profile;