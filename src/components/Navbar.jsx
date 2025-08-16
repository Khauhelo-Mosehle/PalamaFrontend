import React, { useContext, useState } from "react";
import logo from '../assets/images/logo.png';
import { Link, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("token");
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user?.user?.role) return "/";
    return `/${user.user.role}`;
  };

  const getNavLinks = () => {
    const role = user?.user?.role;
    switch (role) {
      case "admin":
        return [
          { name: 'Dashboard', path: "/admin" },
          { name: 'Users', path: "/admin/users" },
          { name: 'Add Driver', path: "/admin/add-driver" },
          { name: 'Manage Drivers', path: "/admin/manage-drivers" },
          { name: 'Testimonials', path: "/admin/testimonials" },
          { name: 'Rides', path: "/admin/rides" }
        ];
      case "driver":
        return [
          { name: "Dashboard", path: "/driver" },
          { name: "Available Rides", path: "/driver/rides" },
          { name: "Current Ride", path: "/driver/current" },
          { name: "History", path: "/driver/history" }
        ];
      case "passenger":
        return [
          { name: "Dashboard", path: "/passenger" },
          { name: "Request Ride", path: "/passenger/request" },
          { name: "Current Ride", path: "/passenger/current" },
          { name: "History", path: "/passenger/history" }
        ];
      default:
        return [];
    }
  };

  if (!user) return null;

  return (
    <nav className="navbar-fixed glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={getDashboardLink()} className="flex-shrink-0 flex items-center space-x-3">
              <img
                src={logo}
                alt="Logo"
                className="w-8 h-8 object-contain rounded-lg shadow-lg"
                draggable="false"
              />
              <h1 className="text-xl font-bold text-blue-600">Palamakoloi</h1>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:ml-8 md:flex md:space-x-4">
              {getNavLinks().map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Notifications and Profile */}
          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <NotificationBell userType={user?.user?.role} />
            
            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none transition-colors"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-semibold text-sm">
                    {user.user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="hidden md:block text-sm font-medium">{user.user.name}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 glass rounded-xl shadow-xl py-2 z-50 border border-white/20 dark:border-slate-700/50">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg mx-2 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mx-2 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 focus:outline-none ml-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 border-t">
              {getNavLinks().map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md text-base font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;