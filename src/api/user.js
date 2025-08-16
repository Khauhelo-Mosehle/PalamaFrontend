import axios from './axios';

// Get all users (admin)
export const getAllUsers = () => axios.get('/users');

// Activate or deactivate a user
export const toggleUserStatus = (id, isActive) =>
  axios.patch(`/users/${id}/status`, { isActive });

// Register a new driver
export const addDriver = (data) =>
  axios.post('/users/register', { ...data, role: 'driver' });

// Update user profile
export const updateProfile = (data) =>
  axios.patch('/users/profile', data);

// Update user (admin)
export const updateUser = (id, data) =>
  axios.patch(`/users/${id}`, data);

// Delete user (admin)
export const deleteUser = (id) =>
  axios.delete(`/users/${id}`);
