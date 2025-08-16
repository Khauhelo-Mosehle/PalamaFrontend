import axios from './axios';

// Get ride statistics by status
export const getRideStatsByStatus = () => {
  return axios.get('/stats/rides/status');
};

// Get ride statistics over time
export const getRideStatsOverTime = () => {
  return axios.get('/stats/rides/time');
};

// Get popular locations
export const getPopularLocations = () => {
  return axios.get('/stats/locations/popular');
};

// Get driver statistics
export const getDriverStats = () => {
  return axios.get('/stats/drivers');
};

// Get passenger statistics
export const getPassengerStats = () => {
  return axios.get('/stats/passengers');
};

// Get revenue statistics
export const getRevenueStats = () => {
  return axios.get('/stats/revenue');
};