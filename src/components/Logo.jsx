import React from 'react';
import logoImage from '../assets/images/logo.png';

function Logo({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8', 
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <div className={`${sizes[size]} ${className}`}>
      <img 
        src={logoImage} 
        alt="Palamakoloi" 
        className="w-full h-full object-contain rounded-xl shadow-lg" 
      />
    </div>
  );
}

export default Logo;