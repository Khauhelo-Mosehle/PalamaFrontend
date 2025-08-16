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
          setUser(null);
        }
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
      setError("Invalid email or password");
      throw err;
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
      setError("Registration failed. Please try again.");
      throw err;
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