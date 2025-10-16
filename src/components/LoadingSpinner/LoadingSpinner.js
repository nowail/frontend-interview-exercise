import React from 'react';
import './LoadingSpinner.css';

/**
 * LoadingSpinner - Reusable loading indicator component
 */
const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'primary',
  message = 'Loading...',
  showMessage = true,
  className = '' 
}) => {
  const spinnerClasses = [
    'loading-spinner',
    `loading-spinner--${size}`,
    `loading-spinner--${color}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className="loading-spinner-container" role="status" aria-live="polite">
      <div className={spinnerClasses} aria-hidden="true">
        <div className="loading-spinner__inner"></div>
      </div>
      {showMessage && (
        <div className="loading-spinner__message">
          {message}
        </div>
      )}
    </div>
  );
};

export default LoadingSpinner;
