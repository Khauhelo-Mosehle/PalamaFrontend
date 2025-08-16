import axios from './axios';

// Function to update driver location
export const updateDriverLocation = (rideId, location) => {
  return axios.post(`/rides/${rideId}/location/driver`, {
    lat: location[0],
    lng: location[1]
  }).catch(error => {
    console.warn("Using mock response for updateDriverLocation due to API error:", error);
    return { data: { success: true } };
  });
};

// Function to update passenger location
export const updatePassengerLocation = (rideId, location) => {
  return axios.post(`/rides/${rideId}/location/passenger`, {
    lat: location[0],
    lng: location[1]
  }).catch(error => {
    console.warn("Using mock response for updatePassengerLocation due to API error:", error);
    return { data: { success: true } };
  });
};

// Function to get driver location
export const getDriverLocation = (rideId) => {
  return axios.get(`/rides/${rideId}/location/driver`).catch(error => {
    console.warn("Using mock data for driver location due to API error:", error);
    
    // Generate a location near Maseru for testing
    const baseLat = -29.3167;
    const baseLng = 27.4833;
    
    // Add some randomness to simulate movement
    const lat = baseLat + (Math.random() - 0.5) * 0.01;
    const lng = baseLng + (Math.random() - 0.5) * 0.01;
    
    return {
      data: {
        location: {
          lat,
          lng
        },
        timestamp: new Date().toISOString()
      }
    };
  });
};

// Function to get passenger location
export const getPassengerLocation = (rideId) => {
  return axios.get(`/rides/${rideId}/location/passenger`).catch(error => {
    console.warn("Using mock data for passenger location due to API error:", error);
    
    // Generate a location near Maseru Mall for testing
    const baseLat = -29.3167;
    const baseLng = 27.4833;
    
    // Add some randomness to simulate movement
    const lat = baseLat + (Math.random() - 0.5) * 0.005;
    const lng = baseLng + (Math.random() - 0.5) * 0.005;
    
    return {
      data: {
        location: {
          lat,
          lng
        },
        timestamp: new Date().toISOString()
      }
    };
  });
};

// Function to calculate ETA
export const calculateETA = (origin, destination) => {
  return axios.post('/location/eta', {
    origin,
    destination
  }).catch(error => {
    console.warn("Using mock data for ETA calculation due to API error:", error);
    
    // Calculate a simple mock ETA based on distance
    const lat1 = origin[0];
    const lon1 = origin[1];
    const lat2 = destination[0];
    const lon2 = destination[1];
    
    // Simple distance calculation
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const distance = R * c; // Distance in km
    
    // Assume average speed of 40 km/h
    const timeMinutes = Math.round(distance * 60 / 40);
    
    return {
      data: {
        eta: timeMinutes,
        distance: distance,
        unit: "km"
      }
    };
  });
};

function deg2rad(deg) {
  return deg * (Math.PI/180);
}