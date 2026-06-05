import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import Button from './Button';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-24 items-center">
          {/* Logo Area */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-3xl font-extrabold text-blue-700 tracking-tight flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                +
              </div>
              HealthCare
            </Link>
          </div>
          
          {/* Main Navigation */}
          <div className="hidden md:flex sm:space-x-10 items-center">
            <Link to="/" className="text-gray-600 inline-flex items-center text-lg font-semibold hover:text-blue-700 transition-colors">
              Home
            </Link>
            <Link to="/doctors" className="text-gray-600 inline-flex items-center text-lg font-semibold hover:text-blue-700 transition-colors">
              Find Doctors
            </Link>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-6">
            {isAuthenticated ? (
              <div className="flex items-center gap-6">
                <span className="text-lg font-semibold text-gray-800">
                  Hi, {user?.fullName?.split(' ')[0]}
                </span>
                
                {user?.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-blue-700 font-bold hover:underline text-lg">Admin</Link>
                )}
                {user?.role === 'doctor' && (
                  <Link to="/doctor/dashboard" className="text-blue-700 font-bold hover:underline text-lg">Dashboard</Link>
                )}
                {user?.role === 'patient' && (
                  <Link to="/patient/profile" className="text-blue-700 font-bold hover:underline text-lg">My Profile</Link>
                )}

                <Button variant="secondary" onClick={handleLogout} className="px-6 py-2">
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login">
                  <span className="text-lg font-bold text-gray-700 hover:text-blue-700 transition-colors cursor-pointer px-2">
                    Log in
                  </span>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="px-8 py-3 rounded-xl shadow-md hover:shadow-lg">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
