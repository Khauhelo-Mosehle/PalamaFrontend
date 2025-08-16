import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    profile: 'Profile Settings',
    users: 'Users',
    drivers: 'Drivers',
    rides: 'Rides',
    logout: 'Sign Out',
    back: 'Back',
    
    // Common
    name: 'Name',
    email: 'Email',
    role: 'Role',
    save: 'Save Changes',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    loading: 'Loading...',
    
    // Profile
    editProfile: 'Edit Profile',
    vehicleInfo: 'Vehicle Information',
    vehicleType: 'Vehicle Type',
    vehicleModel: 'Vehicle Model',
    licensePlate: 'License Plate',
    
    // Rides
    requestRide: 'Request a Ride',
    pickupLocation: 'Pickup Location',
    dropoffLocation: 'Drop-off Location',
    trackRide: 'Track Current Ride',
    rideHistory: 'Ride History',
    
    // Admin
    manageUsers: 'Manage Users',
    manageDrivers: 'Manage Drivers',
    addDriver: 'Add New Driver',
    
    // Messages
    success: 'Success!',
    error: 'Error occurred',
    profileUpdated: 'Profile updated successfully!',
    rideRequested: 'Ride requested successfully!'
  },
  st: {
    // Navigation
    dashboard: 'Boto ea Taolo',
    profile: 'Litlhophiso tsa Profaele',
    users: 'Basebelisi',
    drivers: 'Bakhanni',
    rides: 'Maeto',
    logout: 'Tsoa',
    back: 'Khutla',
    
    // Common
    name: 'Lebitso',
    email: 'Imeile',
    role: 'Karolo',
    save: 'Boloka Liphetoho',
    cancel: 'Hlakola',
    edit: 'Fetola',
    delete: 'Hlakola',
    add: 'Eketsa',
    loading: 'E nka nako...',
    
    // Profile
    editProfile: 'Fetola Profaele',
    vehicleInfo: 'Lintlha tsa Koloi',
    vehicleType: 'Mofuta oa Koloi',
    vehicleModel: 'Mohlala oa Koloi',
    licensePlate: 'Nomoro ea Koloi',
    
    // Rides
    requestRide: 'Kopa Leeto',
    pickupLocation: 'Sebaka sa ho Nka',
    dropoffLocation: 'Sebaka sa ho Theola',
    trackRide: 'Latela Leeto',
    rideHistory: 'Nalane ea Maeto',
    
    // Admin
    manageUsers: 'Laola Basebelisi',
    manageDrivers: 'Laola Bakhanni',
    addDriver: 'Eketsa Mokhanni',
    
    // Messages
    success: 'Katleho!',
    error: 'Ho bile le phoso',
    profileUpdated: 'Profaele e nchafatsitsoe ka katleho!',
    rideRequested: 'Leeto le kopiloe ka katleho!'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  const t = (key) => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};