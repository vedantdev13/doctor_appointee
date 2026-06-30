import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import Button from './Button';
import ConfirmLogoutModal from './ConfirmLogoutModal';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setIsLogoutModalOpen(false);
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo Area */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg leading-none">
                +
              </div>
              HealthCare<span className="text-blue-600">.</span>
            </Link>
          </div>
          
          {/* Main Navigation (Desktop) */}
          <div className="hidden md:flex sm:space-x-8 items-center">
            <Link to="/" className="text-gray-600 inline-flex items-center text-[15px] font-semibold hover:text-blue-600 transition-colors">
              Home
            </Link>
            <Link to="/doctors" className="text-gray-600 inline-flex items-center text-[15px] font-semibold hover:text-blue-600 transition-colors">
              Find Doctors
            </Link>
          </div>

          {/* User Actions (Desktop) */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <div className="flex items-center gap-6">
                <span className="text-[15px] font-medium text-gray-800">
                  Hi, {user?.fullName?.split(' ')[0]}
                </span>
                
                {user?.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-blue-600 font-bold hover:text-blue-700 text-[15px]">Admin</Link>
                )}
                {user?.role === 'doctor' && (
                  <Link to="/doctor/dashboard" className="text-blue-600 font-bold hover:text-blue-700 text-[15px]">Dashboard</Link>
                )}
                {user?.role === 'patient' && (
                  <Link to="/patient/profile" className="text-blue-600 font-bold hover:text-blue-700 text-[15px]">My Profile</Link>
                )}

                <Button variant="secondary" onClick={() => setIsLogoutModalOpen(true)} className="px-5 py-2 text-sm rounded-full bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100">
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-5">
                <Link to="/login">
                  <span className="text-[15px] font-bold text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                    Log in
                  </span>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="px-6 py-2.5 text-[15px] rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-blue-600 focus:outline-none p-2"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg absolute w-full left-0">
          <div className="px-4 pt-2 pb-6 space-y-4">
            <Link 
              to="/" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-gray-600 font-semibold text-base py-2 hover:text-blue-600"
            >
              Home
            </Link>
            <Link 
              to="/doctors" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-gray-600 font-semibold text-base py-2 hover:text-blue-600"
            >
              Find Doctors
            </Link>
            
            <div className="border-t border-gray-100 pt-4 mt-2">
              {isAuthenticated ? (
                <div className="space-y-4">
                  <div className="text-base font-medium text-gray-800">
                    Hi, {user?.fullName}
                  </div>
                  
                  {user?.role === 'admin' && (
                    <Link to="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block text-blue-600 font-bold py-2">Admin Dashboard</Link>
                  )}
                  {user?.role === 'doctor' && (
                    <Link to="/doctor/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block text-blue-600 font-bold py-2">Doctor Dashboard</Link>
                  )}
                  {user?.role === 'patient' && (
                    <Link to="/patient/profile" onClick={() => setIsMobileMenuOpen(false)} className="block text-blue-600 font-bold py-2">My Profile</Link>
                  )}

                  <button 
                    onClick={() => { setIsMobileMenuOpen(false); setIsLogoutModalOpen(true); }} 
                    className="block w-full text-left py-2 text-gray-700 font-semibold hover:text-red-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3 pt-2">
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="secondary" className="w-full justify-center">Log in</Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full justify-center">Sign up</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmLogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
        onConfirm={handleLogout} 
      />
    </nav>
  );
};

export default Navbar;
