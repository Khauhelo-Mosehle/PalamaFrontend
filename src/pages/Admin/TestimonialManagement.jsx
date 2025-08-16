import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import BackButton from '../../components/BackButton';

function TestimonialManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/testimonials/all`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTestimonials(data);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTestimonialStatus = async (id, status) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/testimonials/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchTestimonials(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating testimonial:', error);
    }
  };

  const filteredTestimonials = testimonials.filter(testimonial => {
    if (filter === 'all') return true;
    return testimonial.status === filter;
  });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <BackButton to="/admin" />
        
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Testimonial Management</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Review and manage user testimonials
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            {['all', 'pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
                {status !== 'all' && (
                  <span className="ml-2 bg-slate-200 dark:bg-slate-600 text-xs px-2 py-1 rounded-full">
                    {testimonials.filter(t => t.status === status).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTestimonials.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                No testimonials found for the selected filter.
              </div>
            ) : (
              filteredTestimonials.map((testimonial) => (
                <div key={testimonial.id} className="card p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mr-4">
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                          {testimonial.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                          {testimonial.name}
                        </h3>
                        <div className="flex items-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-sm ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                              ⭐
                            </span>
                          ))}
                          <span className="ml-2 text-sm text-slate-500">
                            {new Date(testimonial.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      testimonial.status === 'approved' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : testimonial.status === 'rejected'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {testimonial.status}
                    </span>
                  </div>
                  
                  <p className="text-slate-600 dark:text-slate-400 mb-4 italic">
                    "{testimonial.message}"
                  </p>
                  
                  {testimonial.status === 'pending' && (
                    <div className="flex space-x-3">
                      <button
                        onClick={() => updateTestimonialStatus(testimonial.id, 'approved')}
                        className="btn-primary py-2 px-4 text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateTestimonialStatus(testimonial.id, 'rejected')}
                        className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default TestimonialManagement;