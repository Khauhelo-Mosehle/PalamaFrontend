import axios from './axios';

// For passengers
export const requestRide = (data) => {
  console.log("Sending ride request with data:", data);
  
  // Ensure coordinates are properly formatted as numbers
  const formattedData = {
    ...data,
    pickupLat: parseFloat(data.pickupLat),
    pickupLng: parseFloat(data.pickupLng),
    dropoffLat: parseFloat(data.dropoffLat),
    dropoffLng: parseFloat(data.dropoffLng),
  };
  
  return axios.post('/rides', formattedData);
};

export const getActiveRide = () => {
  return axios.get('/rides/current');
};

// Get ride details - can be used for both current and specific rides
export const getRideDetails = (rideId) => {
  return axios.get(`/rides/${rideId}`);
};

export const getRideHistory = () => {
  return axios.get('/rides/history');
};

// For drivers
export const getAvailableRides = () => {
  return axios.get('/rides/available');
};

export const acceptRide = (rideId) => {
  return axios.patch(`/rides/${rideId}/accept`);
};

export const updateRideStatus = (rideId, status) => {
  return axios.patch(`/rides/${rideId}/status`, { status });
};

export const completeRide = (rideId) => {
  return axios.patch(`/rides/${rideId}/complete`);
};