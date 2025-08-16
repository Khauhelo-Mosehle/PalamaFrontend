import axios from './axios';

// Authentication API calls
export const login = (credentials) => {
  return axios.post('/auth/login', credentials);
};

export const register = (userData) => {
  return axios.post('/auth/register', userData);
};

export const logout = () => {
  return axios.post('/auth/logout');
};

export const getCurrentUser = () => {
  return axios.get('/auth/me');
};

export const updateProfile = (userData) => {
  return axios.put('/auth/profile', userData);
};