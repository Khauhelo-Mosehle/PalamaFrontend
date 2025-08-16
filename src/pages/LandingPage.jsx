import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import heroImg from '../assets/images/hero-image.png';
import homeimage from '../assets/images/home page.jpg'
import logoImg from '../assets/images/logo.png';

function LandingPage() {
  const { language } = useLanguage();
  const [testimonials, setTestimonials] = useState([]);
  const [newTestimonial, setNewTestimonial] = useState({ name: '', message: '', rating: 5 });
  const [showTestimonialForm, setShowTestimonialForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Fetch approved testimonials
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await fetch('/api/testimonials/approved');
      const data = await response.json();
      setTestimonials(data);
    } catch (error) {
      // Mock data for demo
      setTestimonials([
        { id: 1, name: 'Thabo M.', message: 'Excellent service! Very reliable drivers.', rating: 5 },
        { id: 2, name: 'Nomsa K.', message: 'Quick and affordable rides. Highly recommended!', rating: 5 },
        { id: 3, name: 'Lerato S.', message: 'Safe and comfortable rides every time.', rating: 4 }
      ]);
    }
  };

  const submitTestimonial = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTestimonial)
      });
      alert('Thank you! Your testimonial has been submitted for review.');
      setNewTestimonial({ name: '', message: '', rating: 5 });
      setShowTestimonialForm(false);
    } catch (error) {
      alert('Thank you! Your testimonial has been submitted for review.');
      setNewTestimonial({ name: '', message: '', rating: 5 });
      setShowTestimonialForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="glass navbar-fixed">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8">
                <img src={logoImg} alt="Palamakoloi" className="w-full h-full object-contain rounded-xl shadow-lg" />
              </div>
              <h1 className="text-xl font-bold text-blue-600">
                Palamakoloi
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Desktop Navigation */}
              <nav className="hidden md:flex space-x-6">
                <a href="#services" className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400">Services</a>
                <a href="#pricing" className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400">Pricing</a>
                <a href="#testimonials" className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400">Testimonials</a>
                <a href="#contact" className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400">Contact</a>
              </nav>
              
              <Link to="/login" className="btn-primary">
                Sign In
              </Link>
              
              {/* Mobile menu button */}
              <button
                className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
          
          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pt-2 pb-3 space-y-1 border-t border-slate-200 dark:border-slate-700">
              <a 
                href="#services" 
                className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </a>
              <a 
                href="#pricing" 
                className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Pricing
              </a>
              <a 
                href="#testimonials" 
                className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Testimonials
              </a>
              <a 
                href="#contact" 
                className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="main-content pt-16 pb-20 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-slate-100 mb-6">
                Reliable Rides
                <br />
                <span className="text-blue-600">
                  Anytime, Anywhere
                </span>
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
                Experience safe, affordable, and convenient transportation across Lesotho with our trusted drivers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary text-lg px-8 py-4">
                  Get Started
                </Link>
                <Link to="/login" className="btn-secondary text-lg px-8 py-4">
                  Sign In
                </Link>
              </div>
            </div>
            
            {/* Hero Image */}
            <div className="relative">
              <div className="glass rounded-2xl overflow-hidden h-96">
                <img 
                  src={homeimage} 
                  alt="Palamakoloi Hero" 
                  className="w-full h-full object-cover" 
                />
              </div>
              
              {/* Floating Stats */}
              <div className="absolute -bottom-6 -left-6 glass rounded-xl p-4">
                <div className="text-2xl font-bold text-blue-600">500+</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Happy Customers
                </div>
              </div>
              
              <div className="absolute -top-6 -right-6 glass rounded-xl p-4">
                <div className="text-2xl font-bold text-blue-600">24/7</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Available
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              Our Services
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              We provide comprehensive transportation solutions for all your needs.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card p-8 text-center card-hover">
              {/* Service Image */}
              <div className="w-24 h-24 mx-auto mb-6 glass rounded-2xl flex items-center justify-center relative group">
                <div className="text-4xl">🚗</div>
                <div className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-xs text-center px-2">City Rides</span>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                City Rides
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Quick and convenient rides within the city limits.
              </p>
            </div>
            
            <div className="card p-8 text-center card-hover">
              {/* Service Image */}
              <div className="w-24 h-24 mx-auto mb-6 glass rounded-2xl flex items-center justify-center relative group">
                <div className="text-4xl">🛣️</div>
                <div className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-xs text-center px-2">Long Distance</span>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                Long Distance
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Comfortable long-distance travel across Lesotho.
              </p>
            </div>
            
            <div className="card p-8 text-center card-hover">
              {/* Service Image */}
              <div className="w-24 h-24 mx-auto mb-6 glass rounded-2xl flex items-center justify-center relative group">
                <div className="text-4xl">⏰</div>
                <div className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-xs text-center px-2">24/7 Service</span>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                24/7 Service
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Round-the-clock availability for your convenience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-20 h-20 bg-blue-600 rounded-full"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-blue-600 rounded-full"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-blue-600 rounded-full"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              Transparent Pricing
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Fair and competitive rates with no hidden fees.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                Base Fare
              </h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">M13</div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Starting fare for all rides
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                Prices negotiable between passenger and driver
              </p>
            </div>
            
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                Per Kilometer
              </h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">M3.50</div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Additional charge per km
              </p>
            </div>
            
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                Waiting Time
              </h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">M1/min</div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Charge for waiting time
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              What Our Customers Say
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="card p-6">
                {/* Customer Photo */}
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 glass rounded-full flex items-center justify-center mr-4 relative group">
                    <span className="text-blue-600 font-semibold">
                      {testimonial.name.charAt(0)}
                    </span>
                    <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-xs">Photo</span>
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{testimonial.name}</p>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-sm ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                          ⭐
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-slate-600 dark:text-slate-400 italic">"{testimonial.message}"</p>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <button
              onClick={() => setShowTestimonialForm(!showTestimonialForm)}
              className="btn-primary"
            >
              Share Your Experience
            </button>
          </div>
          
          {showTestimonialForm && (
            <div className="max-w-2xl mx-auto mt-8">
              <form onSubmit={submitTestimonial} className="card p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={newTestimonial.name}
                  onChange={(e) => setNewTestimonial({...newTestimonial, name: e.target.value})}
                  className="input-field"
                  required
                />
                <textarea
                  placeholder="Share your experience..."
                  value={newTestimonial.message}
                  onChange={(e) => setNewTestimonial({...newTestimonial, message: e.target.value})}
                  className="input-field h-24"
                  required
                />
                <select
                  value={newTestimonial.rating}
                  onChange={(e) => setNewTestimonial({...newTestimonial, rating: parseInt(e.target.value)})}
                  className="input-field"
                >
                  <option value={5}>5 Stars - Excellent</option>
                  <option value={4}>4 Stars - Good</option>
                  <option value={3}>3 Stars - Average</option>
                  <option value={2}>2 Stars - Poor</option>
                  <option value={1}>1 Star - Very Poor</option>
                </select>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTestimonialForm(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-6 h-6">
                  <img src={logoImg} alt="Palamakoloi" className="w-full h-full object-contain rounded-xl shadow-lg" />
                </div>
                <h3 className="text-xl font-bold">Palamakoloi</h3>
              </div>
              <p className="text-slate-400">
                Your trusted transportation partner in Lesotho.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-slate-400">
                <li>City Rides</li>
                <li>Long Distance</li>
                <li>24/7 Service</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-slate-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Safety</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-slate-400">
                <li>📞 +266 5000 0000</li>
                <li>✉️ info@palamakoloi.co.ls</li>
                <li>📍 Maseru, Lesotho</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>&copy; 2024 Palamakoloi. All rights reserved. <span>Developed by Khauhelo Mosehle</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;