import React from "react";
import Navbar from "./Navbar";
import { useTheme } from "../context/ThemeContext";

function DashboardLayout({ children }) {
  const { theme } = useTheme();
  
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors">
      <Navbar />
      <main className="main-content flex-grow p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto animate-slide-in">
          {children}
        </div>
      </main>
      <footer className="p-4 text-center text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
        <p>© 2024 Palamakoloi. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default DashboardLayout;