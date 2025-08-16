import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import EmailVerification from "./pages/Auth/EmailVerification";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import DriverDashboard from "./pages/Driver/DriverDashboard";
import PassengerDashboard from "./pages/Passenger/PassengerDashboard";
import AddDriver from "./pages/Admin/AddDriver";
import ManageDrivers from "./pages/Admin/ManageDrivers";
import Testimonials from "./pages/Admin/Testimonials";
import TestimonialManagement from "./pages/Admin/TestimonialManagement";
import Rides from "./pages/Admin/Rides";
import Users from "./pages/Admin/Users";
import AvailableRides from "./pages/Driver/AvailableRides";
import AcceptedRide from "./pages/Driver/AcceptedRide";
import RideHistory from "./pages/Driver/RideHistory";
import RequestRide from "./pages/Passenger/RequestRide";
import ActiveRide from "./pages/Passenger/ActiveRide";
import PassengerHistory from "./pages/Passenger/RideHistory";
import PrivateRoute from "./routes/PrivateRoute";
import RoleRoute from "./routes/RoleRoute";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-email" element={<EmailVerification />} />
                <Route path="/profile" element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="/admin/add-driver" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AddDriver />
                  </RoleRoute>
                } />
                <Route path="/admin/manage-drivers" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <ManageDrivers />
                  </RoleRoute>
                } />
                <Route path="/admin/testimonials" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <TestimonialManagement />
                  </RoleRoute>
                } />
                <Route path="/admin/rides" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <Rides />
                  </RoleRoute>
                } />
                <Route path="/admin/users" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <Users />
                  </RoleRoute>
                } />

                {/* Driver Routes */}
                <Route path="/driver" element={
                  <RoleRoute allowedRoles={["driver"]}>
                    <DriverDashboard />
                  </RoleRoute>
                } />
                <Route path="/driver/rides" element={
                  <RoleRoute allowedRoles={["driver"]}>
                    <AvailableRides />
                  </RoleRoute>
                } />
                <Route path="/driver/current" element={
                  <RoleRoute allowedRoles={["driver"]}>
                    <AcceptedRide />
                  </RoleRoute>
                } />
                <Route path="/driver/history" element={
                  <RoleRoute allowedRoles={["driver"]}>
                    <RideHistory />
                  </RoleRoute>
                } />

                {/* Passenger Routes */}
                <Route path="/passenger" element={
                  <RoleRoute allowedRoles={["passenger"]}>
                    <PassengerDashboard />
                  </RoleRoute>
                } />
                <Route path="/passenger/request" element={
                  <RoleRoute allowedRoles={["passenger"]}>
                    <RequestRide />
                  </RoleRoute>
                } />
                <Route path="/passenger/current" element={
                  <RoleRoute allowedRoles={["passenger"]}>
                    <ActiveRide />
                  </RoleRoute>
                } />
                <Route path="/passenger/history" element={
                  <RoleRoute allowedRoles={["passenger"]}>
                    <PassengerHistory />
                  </RoleRoute>
                } />
              </Routes>
            </BrowserRouter>
            <ToastContainer 
              position="top-right" 
              autoClose={3000} 
              theme="colored"
              hideProgressBar={false}
              closeOnClick
              pauseOnHover
            />
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;