import React from 'react';

const Button = ({ 
  children, 
  onClick, 
  type = 'button', 
  variant = 'primary', 
  fullWidth = false, 
  disabled = false,
  className = ''
}) => {
  const baseStyles = "inline-flex justify-center items-center px-6 py-3 text-lg font-bold rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 min-h-[48px]";
  
  const variants = {
    primary: "border border-transparent text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg focus:ring-blue-500",
    secondary: "border-2 border-gray-200 text-gray-800 bg-white hover:bg-gray-50 hover:border-gray-300 shadow-sm focus:ring-blue-500",
    success: "border border-transparent text-white bg-green-600 hover:bg-green-700 shadow-md focus:ring-green-500",
    danger: "border border-transparent text-white bg-red-600 hover:bg-red-700 shadow-md focus:ring-red-500",
  };

  const widthStyle = fullWidth ? "w-full" : "";
  const disabledStyle = disabled ? "opacity-50 cursor-not-allowed" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${widthStyle} ${disabledStyle} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
