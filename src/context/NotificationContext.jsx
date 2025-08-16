import React, { createContext, useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { getAvailableRides } from '../api/ride';
import AuthContext from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [driverNotifications, setDriverNotifications] = useState([]);
  const [passengerNotifications, setPassengerNotifications] = useState([]);
  const [availableRidesCount, setAvailableRidesCount] = useState(0);
  const { user } = useContext(AuthContext);
  
  // Poll for available rides for drivers
  useEffect(() => {
    if (!user || user?.user?.role !== 'driver') return;
    
    const checkAvailableRides = async () => {
      try {
        const res = await getAvailableRides();
        const rides = res.data || [];
        
        // Update count
        setAvailableRidesCount(rides.length);
        
        // Check if there are new rides since last check
        if (driverNotifications.length > 0) {
          const lastNotificationTime = new Date(driverNotifications[0].timestamp);
          
          // Find rides created after the last notification
          const newRides = rides.filter(ride => {
            return new Date(ride.createdAt) > lastNotificationTime;
          });
          
          // Create notifications for new rides
          if (newRides.length > 0) {
            const newNotifications = newRides.map(ride => ({
              id: ride.id,
              type: 'new_ride',
              message: `New ride request from ${ride.pickupLocation} to ${ride.dropoffLocation}`,
              timestamp: new Date().toISOString(),
              read: false
            }));
            
            // Show toast for new rides
            toast.info(`${newRides.length} new ride request${newRides.length > 1 ? 's' : ''} available!`, {
              onClick: () => window.location.href = '/driver/rides'
            });
            
            // Update notifications
            setDriverNotifications(prev => [...newNotifications, ...prev]);
          }
        } else if (rides.length > 0 && driverNotifications.length === 0) {
          // First check, create initial notifications
          const initialNotifications = rides.map(ride => ({
            id: ride.id,
            type: 'new_ride',
            message: `Ride request from ${ride.pickupLocation} to ${ride.dropoffLocation}`,
            timestamp: new Date().toISOString(),
            read: false
          }));
          
          setDriverNotifications(initialNotifications);
        }
      } catch (error) {
        console.error('Error checking for available rides:', error);
      }
    };
    
    // Check immediately
    checkAvailableRides();
    
    // Then check every 30 seconds
    const interval = setInterval(checkAvailableRides, 30000);
    
    return () => clearInterval(interval);
  }, [user]);
  
  // Mark notifications as read
  const markAsRead = (id, userType) => {
    if (userType === 'driver') {
      setDriverNotifications(prev => 
        prev.map(notif => notif.id === id ? { ...notif, read: true } : notif)
      );
    } else {
      setPassengerNotifications(prev => 
        prev.map(notif => notif.id === id ? { ...notif, read: true } : notif)
      );
    }
  };
  
  // Add a notification for passenger when ride is accepted
  const addPassengerNotification = (ride) => {
    const notification = {
      id: ride.id,
      type: 'ride_accepted',
      message: `Your ride has been accepted by ${ride.driver?.name || 'a driver'}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    setPassengerNotifications(prev => [notification, ...prev]);
    
    // Show toast
    toast.success('A driver has accepted your ride request!', {
      onClick: () => window.location.href = '/passenger/current'
    });
  };
  
  // Clear all notifications
  const clearNotifications = (userType) => {
    if (userType === 'driver') {
      setDriverNotifications([]);
    } else {
      setPassengerNotifications([]);
    }
  };
  
  return (
    <NotificationContext.Provider 
      value={{ 
        driverNotifications, 
        passengerNotifications,
        availableRidesCount,
        markAsRead,
        addPassengerNotification,
        clearNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;