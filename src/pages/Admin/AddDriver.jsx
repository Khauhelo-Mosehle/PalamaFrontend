import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import { addDriver } from "../../api/user";

function AddDriver() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    vehicleType: "",
    vehicleModel: "",
    vehiclePlate: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await addDriver(form);
      toast.success("✅ Driver added successfully!");
      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        vehicleType: "",
        vehicleModel: "",
        vehiclePlate: "",
      });
      
      setTimeout(() => {
        toast.info("💡 Manage drivers or view all users", {
          autoClose: 4000,
          onClick: () => navigate('/admin/manage-drivers')
        });
      }, 1500);
    } catch {
      toast.error("Failed to add driver. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <BackButton to="/admin" />
        <div className="bg-white p-6 rounded-xl shadow space-y-4">
          <h2 className="text-2xl font-bold text-gray-800">Add New Driver</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Driver's Name"
            required
          />
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Email"
            required
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Password"
            required
          />
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Phone Number (optional)"
          />
          <input
            name="vehicleType"
            value={form.vehicleType}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Vehicle Type (e.g., Car, Van, Bike)"
            required
          />
          <input
            name="vehicleModel"
            value={form.vehicleModel}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Vehicle Model (e.g., Toyota Corolla)"
            required
          />
          <input
            name="vehiclePlate"
            value={form.vehiclePlate}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            placeholder="Vehicle Plate Number"
            required
          />
          <button
            type="submit"
            className={`w-full py-2 rounded transition-colors ${
              loading 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
            disabled={loading}
          >
            {loading ? "Adding Driver..." : "Register Driver"}
          </button>
        </form>
        
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Quick Actions</h4>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate('/admin/manage-drivers')}
              className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              🚗 Manage Drivers
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              👥 All Users
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              🏠 Dashboard
            </button>
          </div>
        </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AddDriver;
