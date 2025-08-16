import React from "react";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-blue-50 text-gray-900">
      <header className="bg-blue-600 text-white shadow p-4">
        <div className="max-w-6xl mx-auto text-xl font-bold">🚗 Palama Koloi</div>
      </header>
      <main className="max-w-6xl mx-auto p-4">{children}</main>
    </div>
  );
}

export default Layout;
