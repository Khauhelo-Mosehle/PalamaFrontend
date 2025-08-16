import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import BackButton from '../../components/BackButton';
import { toast } from 'react-toastify';

function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      // Mock data for demo
      setTestimonials([
        { id: 1, name: 'John Doe', message: 'Great service!', rating: 5, status: 'pending', createdAt: new Date() },
        { id: 2, name: 'Jane Smith', message: 'Very reliable drivers.', rating: 4, status: 'approved', createdAt: new Date() },
        { id: 3, name: 'Bob Wilson', message: 'Could be better.', rating: 2, status: 'rejected', createdAt: new Date() }
      ]);
    } catch (error) {
      toast.error('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  const updateTestimonialStatus = async (id, status) => {
    try {
      setTestimonials(prev => 
        prev.map(t => t.id === id ? { ...t, status } : t)
      );
      toast.success(`Testimonial ${status} successfully!`);
    } catch (error) {
      toast.error('Failed to update testimonial');
    }
  };

  const deleteTestimonial = async (id) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      try {
        setTestimonials(prev => prev.filter(t => t.id !== id));
        toast.success('Testimonial deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete testimonial');
      }
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <BackButton to="/admin" />
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      </DashboardLayout>
    );
  }

  const pendingCount = testimonials.filter(t => t.status === 'pending').length;
  const approvedCount = testimonials.filter(t => t.status === 'approved').length;

  return (
    <DashboardLayout>
      <BackButton to="/admin" />
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
            Manage Testimonials
          </h1>
          <div className="flex space-x-4">
            <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-3 py-1 rounded-full text-sm">
              {pendingCount} Pending
            </span>
            <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm">
              {approvedCount} Approved
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    {testimonial.name}
                  </h3>
                  <div className="flex mt-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={`text-sm ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  testimonial.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  testimonial.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                }`}>
                  {testimonial.status.charAt(0).toUpperCase() + testimonial.status.slice(1)}
                </span>
              </div>
              
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                "{testimonial.message}"
              </p>
              
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Submitted: {testimonial.createdAt.toLocaleDateString()}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {testimonial.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateTestimonialStatus(testimonial.id, 'approved')}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => updateTestimonialStatus(testimonial.id, 'rejected')}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </>
                )}
                
                {testimonial.status === 'approved' && (
                  <button
                    onClick={() => updateTestimonialStatus(testimonial.id, 'rejected')}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                  >
                    Reject
                  </button>
                )}
                
                {testimonial.status === 'rejected' && (
                  <button
                    onClick={() => updateTestimonialStatus(testimonial.id, 'approved')}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                  >
                    Approve
                  </button>
                )}
                
                <button
                  onClick={() => deleteTestimonial(testimonial.id)}
                  className="px-3 py-1 bg-gray-600 text-white text-sm rounded-md hover:bg-gray-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {testimonials.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-2">
              No Testimonials Yet
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Customer testimonials will appear here for review.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Testimonials;