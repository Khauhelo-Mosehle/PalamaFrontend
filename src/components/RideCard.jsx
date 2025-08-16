import React, { useState } from 'react';

function RideCard({ ride, onAccept, userRole }) {
  const [accepting, setAccepting] = useState(false);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      await onAccept(ride._id || ride.id);
    } finally {
      setAccepting(false);
    }
  };

  // Format date if available
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  // Get status display
  const getStatusDisplay = (status) => {
    if (!status) return 'Pending';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Get status color classes
  const getStatusClasses = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            {userRole === 'driver' 
              ? `${ride.passenger?.name || ride.passengerName || "Passenger"}` 
              : `${ride.driver?.name || ride.driverName || "Not assigned"}`}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {formatDate(ride.createdAt)}
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClasses(ride.status)}`}>
          {getStatusDisplay(ride.status)}
        </div>
      </div>
      
      <div className="space-y-3 mb-4">
        <div className="flex items-start">
          <div className="w-8 flex-shrink-0 text-blue-600">
            <span className="inline-block w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-center text-xs">A</span>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Pickup Location</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {ride.pickupLocation || ride.pickup || "Not specified"}
            </p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="w-8 flex-shrink-0 text-blue-600">
            <span className="inline-block w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-center text-xs">B</span>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Dropoff Location</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {ride.dropoffLocation || ride.dropoff || "Not specified"}
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-700 pt-4">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Estimated Fare</p>
          <p className="text-lg font-bold text-blue-600">M{ride.estimatedFare || ride.fare || "25-35"}</p>
        </div>
        
        {userRole === 'driver' && (!ride.status || ride.status === 'pending') && onAccept && (
          <button 
            onClick={handleAccept}
            disabled={accepting}
            className={`btn-primary ${accepting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {accepting ? 'Accepting...' : 'Accept Ride'}
          </button>
        )}
      </div>
    </div>
  );
}

export default RideCard;