import React from 'react';

function ImagePlaceholder({ 
  width = 'w-full', 
  height = 'h-48', 
  icon = '🖼️', 
  text = 'Image Placeholder',
  className = '' 
}) {
  return (
    <div className={`${width} ${height} glass rounded-2xl flex flex-col items-center justify-center ${className}`}>
      <div className="text-4xl mb-2">{icon}</div>
      <p className="text-slate-600 dark:text-slate-400 text-sm text-center px-4">
        {text}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-500 mt-1 text-center px-2">
        Replace with your image
      </p>
    </div>
  );
}

export default ImagePlaceholder;