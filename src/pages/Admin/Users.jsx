import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import BackButton from "../../components/BackButton";
import { toast } from "react-toastify";
import { getAllUsers, toggleUserStatus, deleteUser, updateUser } from "../../api/user"; 

function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers(); 
      setUsers(res.data);
    } catch {
      toast.error("Failed to load users.");
    }
  };

  const toggleActivation = async (id, currentStatus) => {
    try {
      await toggleUserStatus(id, !currentStatus); 
      toast.success("Account status updated.");
      fetchUsers(); 
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user.id);
    setEditForm({
      name: user.name,
      email: user.email,
      vehicleType: user.vehicleType || '',
      vehicleModel: user.vehicleModel || '',
      vehiclePlate: user.vehiclePlate || ''
    });
  };

  const handleSave = async (id) => {
    try {
      await updateUser(id, editForm);
      toast.success("User updated successfully!");
      setEditingUser(null);
      fetchUsers();
    } catch {
      toast.error("Failed to update user.");
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await deleteUser(id);
        toast.success("User deleted successfully!");
        fetchUsers();
      } catch {
        toast.error("Failed to delete user.");
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <BackButton to="/admin" />
        <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {users.map((user) => (
            <div key={user.id} className="bg-white rounded-lg shadow-md p-6 space-y-4">
              {editingUser === user.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md"
                    placeholder="Name"
                  />
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full px-3 py-2 border rounded-md"
                    placeholder="Email"
                  />
                  {user.role === "driver" && (
                    <>
                      <select
                        value={editForm.vehicleType}
                        onChange={(e) => setEditForm({...editForm, vehicleType: e.target.value})}
                        className="w-full px-3 py-2 border rounded-md"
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
                        className="w-full px-3 py-2 border rounded-md"
                        placeholder="Vehicle Model"
                      />
                      <input
                        type="text"
                        value={editForm.vehiclePlate}
                        onChange={(e) => setEditForm({...editForm, vehiclePlate: e.target.value})}
                        className="w-full px-3 py-2 border rounded-md"
                        placeholder="License Plate"
                      />
                    </>
                  )}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSave(user.id)}
                      className="btn-success text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingUser(null)}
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
                      <span className="text-blue-600 font-semibold">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{user.name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Role:</span> <span className="capitalize">{user.role}</span></p>
                    
                    {user.role === "driver" && (
                      <>
                        <p><span className="font-medium">Status:</span>{" "}
                          <span className={`px-2 py-1 rounded-full text-xs ${user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </p>
                        {user.vehicleType && (
                          <p><span className="font-medium">Vehicle:</span> {user.vehicleType} - {user.vehicleModel}</p>
                        )}
                        {user.vehiclePlate && (
                          <p><span className="font-medium">Plate:</span> {user.vehiclePlate}</p>
                        )}
                      </>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="btn-primary text-sm"
                    >
                      Edit
                    </button>
                    
                    {user.role === "driver" && (
                      <button
                        onClick={() => toggleActivation(user.id, user.isActive)}
                        className={`text-sm px-3 py-1 rounded-md transition-colors ${
                          user.isActive 
                            ? "bg-yellow-600 hover:bg-yellow-700 text-white" 
                            : "bg-green-600 hover:bg-green-700 text-white"
                        }`}
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDelete(user.id, user.name)}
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
        
        {users.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No users found.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Users;
