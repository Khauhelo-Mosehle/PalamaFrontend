import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

function NotificationBell({ userType }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { 
    driverNotifications, 
    passengerNotifications, 
    availableRidesCount,
    markAsRead, 
    clearNotifications 
  } = useNotifications();
  const navigate = useNavigate();
  
  const notifications = userType === 'driver' ? driverNotifications : passengerNotifications;
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const handleNotificationClick = (notification) => {
    markAsRead(notification.id, userType);
    
    if (userType === 'driver') {
      if (notification.type === 'new_ride') {
        navigate('/driver/rides');
      }
    } else {
      if (notification.type === 'ride_accepted') {
        navigate('/passenger/current');
      }
    }
    
    setShowDropdown(false);
  };
  
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <div className="relative">
      <button 
        className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        
        {/* Notification Badge */}
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount}
          </span>
        )}
        
        {/* Available Rides Badge for Drivers */}
        {userType === 'driver' && availableRidesCount > 0 && (
          <span className="absolute bottom-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 translate-y-1/2 bg-green-600 rounded-full">
            {availableRidesCount}
          </span>
        )}
      </button>
      
      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-lg z-50 border border-slate-200 dark:border-slate-700">
          <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">Notifications</h3>
            {notifications.length > 0 && (
              <button 
                onClick={() => clearNotifications(userType)}
                className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Clear all
              </button>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                No notifications
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-3 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer ${
                    !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <p className={`text-sm ${!notification.read ? 'font-medium text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}`}>
                      {notification.message}
                    </p>
                    <span className="text-xs text-slate-500 dark:text-slate-500 whitespace-nowrap ml-2">
                      {formatTime(notification.timestamp)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {userType === 'driver' && (
            <div className="p-3 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => {
                  navigate('/driver/rides');
                  setShowDropdown(false);
                }}
                className="w-full py-2 text-sm text-center text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                View Available Rides ({availableRidesCount})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;