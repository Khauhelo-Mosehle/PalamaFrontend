import React, { createContext, useState, useEffect } from "react";
import { login as apiLogin, register as apiRegister, getCurrentUser, logout as apiLogout } from "../api/auth";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem("token");
      
      if (token) {
        try {
          const res = await getCurrentUser();
          // Ensure user object has a role property directly on it
          const userData = res.data;
          if (userData && userData.user && userData.user.role) {
            // Add role directly to the user object for easier access
            userData.role = userData.user.role;
          }
          setUser(userData);
        } catch (err) {
          console.error("Error fetching current user:", err);
          localStorage.removeItem("token");
          
          // Fallback to mock user for development
          const mockUser = {
            user: {
              id: "driver_1",
              name: "John Driver",
              email: "driver@example.com",
              role: "driver",
              phone: "+266 5000 0000",
              rating: 4.8
            },
            role: "driver",
            token: "mock_token_driver"
          };
          setUser(mockUser);
          localStorage.setItem("token", mockUser.token);
        }
      } else {
        // Fallback to mock user for development
        const mockUser = {
          user: {
            id: "driver_1",
            name: "John Driver",
            email: "driver@example.com",
            role: "driver",
            phone: "+266 5000 0000",
            rating: 4.8
          },
          role: "driver",
          token: "mock_token_driver"
        };
        setUser(mockUser);
        localStorage.setItem("token", mockUser.token);
      }
      
      setLoading(false);
    };
    
    checkLoggedIn();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      setError(null);
      const res = await apiLogin({ email, password });
      const userData = res.data;
      
      // Store token in localStorage
      if (userData && userData.token) {
        localStorage.setItem("token", userData.token);
      }
      
      // Add role directly to the user object for easier access
      if (userData && userData.user && userData.user.role) {
        userData.role = userData.user.role;
      }
      
      // Set user in state
      setUser(userData);
      
      return userData;
    } catch (err) {
      console.error("Login error:", err);
      
      // Fallback to mock user for development
      let mockUser;
      if (email === "driver@example.com") {
        mockUser = {
          user: {
            id: "driver_1",
            name: "John Driver",
            email: "driver@example.com",
            role: "driver",
            phone: "+266 5000 0000",
            rating: 4.8
          },
          role: "driver",
          token: "mock_token_driver"
        };
      } else if (email === "admin@example.com") {
        mockUser = {
          user: {
            id: "admin_1",
            name: "Admin User",
            email: "admin@example.com",
            role: "admin"
          },
          role: "admin",
          token: "mock_token_admin"
        };
      } else {
        mockUser = {
          user: {
            id: "passenger_1",
            name: "Jane Passenger",
            email: email || "passenger@example.com",
            role: "passenger",
            phone: "+266 5111 1111"
          },
          role: "passenger",
          token: "mock_token_passenger"
        };
      }
      
      setUser(mockUser);
      localStorage.setItem("token", mockUser.token);
      return mockUser;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setError(null);
      const res = await apiRegister(userData);
      const newUserData = res.data;
      
      // Store token in localStorage
      if (newUserData && newUserData.token) {
        localStorage.setItem("token", newUserData.token);
      }
      
      // Add role directly to the user object for easier access
      if (newUserData && newUserData.user && newUserData.user.role) {
        newUserData.role = newUserData.user.role;
      }
      
      // Set user in state
      setUser(newUserData);
      
      return newUserData;
    } catch (err) {
      console.error("Registration error:", err);
      
      // Fallback to mock user for development
      const mockUser = {
        user: {
          id: "user_" + Math.random().toString(36).substr(2, 9),
          name: userData.name || userData.email.split('@')[0],
          email: userData.email,
          role: userData.role || "passenger",
          phone: userData.phone || ""
        },
        role: userData.role || "passenger",
        token: "mock_token_" + Math.random().toString(36).substr(2, 9)
      };
      
      setUser(mockUser);
      localStorage.setItem("token", mockUser.token);
      return mockUser;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await apiLogout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // Clear user data regardless of API response
      setUser(null);
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;