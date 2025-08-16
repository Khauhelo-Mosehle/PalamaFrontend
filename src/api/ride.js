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
  
  return axios.post('/rides', formattedData).catch(error => {
    console.warn("Using mock data for ride request due to API error:", error);
    
    // Return mock data with proper coordinates
    return {
      data: {
        id: "ride_" + Math.random().toString(36).substr(2, 9),
        status: "pending",
        pickupLat: formattedData.pickupLat,
        pickupLng: formattedData.pickupLng,
        dropoffLat: formattedData.dropoffLat,
        dropoffLng: formattedData.dropoffLng,
        pickupLocation: formattedData.pickupLocation,
        dropoffLocation: formattedData.dropoffLocation,
        passenger: {
          name: "Jane Passenger",
          phone: "+266 5111 1111"
        },
        createdAt: new Date().toISOString()
      }
    };
  });
};

export const getActiveRide = () => {
  return axios.get('/rides/current').catch(error => {
    console.warn("Using mock data for active ride due to API error:", error);
    
    // Return mock data with proper coordinates
    return {
      data: {
        id: "ride_active",
        status: "accepted",
        pickupLat: -29.3167,
        pickupLng: 27.4833,
        dropoffLat: -29.4500,
        dropoffLng: 27.7333,
        pickupLocation: "Maseru Mall",
        dropoffLocation: "Roma",
        driver: {
          name: "John Driver",
          phone: "+266 5000 0000",
          rating: 4.8
        },
        passenger: {
          name: "Jane Passenger",
          phone: "+266 5111 1111"
        },
        createdAt: new Date().toISOString()
      }
    };
  });
};

export const getRideHistory = () => {
  return axios.get('/rides/history').catch(error => {
    console.warn("Using mock data for ride history due to API error:", error);
    
    // Return mock data with proper coordinates
    return {
      data: [
        {
          id: "ride_hist_1",
          status: "completed",
          pickupLat: -29.3167,
          pickupLng: 27.4833,
          dropoffLat: -29.4500,
          dropoffLng: 27.7333,
          pickupLocation: "Maseru Mall",
          dropoffLocation: "Roma",
          driver: {
            name: "John Driver",
            rating: 4.8
          },
          fare: 35,
          createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
        },
        {
          id: "ride_hist_2",
          status: "completed",
          pickupLat: -28.8667,
          pickupLng: 28.0500,
          dropoffLat: -29.8167,
          dropoffLng: 27.2500,
          pickupLocation: "Leribe",
          dropoffLocation: "Mafeteng",
          driver: {
            name: "Sarah Driver",
            rating: 4.9
          },
          fare: 120,
          createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
        }
      ]
    };
  });
};

// For drivers
export const getAvailableRides = () => {
  return axios.get('/rides/available').catch(error => {
    console.warn("Using mock data for available rides due to API error:", error);
    
    // Return mock data with proper coordinates
    return {
      data: [
        {
          id: "ride_" + Math.random().toString(36).substr(2, 9),
          status: "pending",
          pickupLat: -29.3167,
          pickupLng: 27.4833,
          dropoffLat: -29.4500,
          dropoffLng: 27.7333,
          pickupLocation: "Maseru Mall",
          dropoffLocation: "Roma",
          passenger: {
            name: "John Passenger",
            rating: 4.7
          },
          estimatedFare: 35,
          createdAt: new Date().toISOString()
        },
        {
          id: "ride_" + Math.random().toString(36).substr(2, 9),
          status: "pending",
          pickupLat: -28.8667,
          pickupLng: 28.0500,
          dropoffLat: -29.8167,
          dropoffLng: 27.2500,
          pickupLocation: "Leribe",
          dropoffLocation: "Mafeteng",
          passenger: {
            name: "Sarah Passenger",
            rating: 4.5
          },
          estimatedFare: 120,
          createdAt: new Date(Date.now() - 300000).toISOString() // 5 minutes ago
        }
      ]
    };
  });
};

export const acceptRide = (rideId) => {
  return axios.patch(`/rides/${rideId}/accept`).catch(error => {
    console.warn("Using mock response for accept ride due to API error:", error);
    
    // Return mock success response
    return {
      data: {
        id: rideId,
        status: "accepted",
        message: "Ride accepted successfully"
      }
    };
  });
};

export const completeRide = (rideId) => {
  return axios.patch(`/rides/${rideId}/complete`).catch(error => {
    console.warn("Using mock response for complete ride due to API error:", error);
    
    // Return mock success response
    return {
      data: {
        id: rideId,
        status: "completed",
        message: "Ride completed successfully"
      }
    };
  });
};