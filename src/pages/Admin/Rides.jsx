import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../../components/Layout";

function Rides() {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    const fetchRides = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/rides");
        setRides(res.data);
      } catch {
        alert("Failed to load rides.");
      }
    };
    fetchRides();
  }, []);

  return (
    <Layout>
      <div className="overflow-x-auto">
        <h2 className="text-2xl font-bold text-blue-700 mb-4">All Ride Requests</h2>
        <table className="w-full border bg-white shadow-md rounded">
          <thead className="bg-blue-100">
            <tr>
              <th className="p-2">Passenger</th>
              <th className="p-2">Driver</th>
              <th className="p-2">Pickup</th>
              <th className="p-2">Drop-off</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rides.map((ride, idx) => (
              <tr key={idx} className="border-t hover:bg-gray-50">
                <td className="p-2">{ride.passengerName}</td>
                <td className="p-2">{ride.driverName || "Not assigned"}</td>
                <td className="p-2">{ride.pickup}</td>
                <td className="p-2">{ride.dropoff}</td>
                <td className="p-2 capitalize text-sm">{ride.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default Rides;
