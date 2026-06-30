import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import ConfirmLogoutModal from '../common/ConfirmLogoutModal';

const DoctorLayout = () => {
  const dispatch = useDispatch();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setIsLogoutModalOpen(false);
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-blue-700 text-white flex flex-col shadow-xl transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold tracking-wide">Doctor Portal</h2>
          <button 
            className="md:hidden text-blue-200 hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <Link to="/doctor/dashboard" onClick={() => setIsSidebarOpen(false)} className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            Dashboard
          </Link>
          <Link to="/doctor/profile" onClick={() => setIsSidebarOpen(false)} className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            My Profile
          </Link>
          <Link to="/doctor/availability" onClick={() => setIsSidebarOpen(false)} className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            Availability
          </Link>
          <Link to="/doctor/appointments" onClick={() => setIsSidebarOpen(false)} className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            Appointments
          </Link>
        </nav>
        <div className="p-4">
          <button 
            onClick={() => { setIsSidebarOpen(false); setIsLogoutModalOpen(true); }}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md transition-colors text-lg"
          >
            Logout
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-600 hover:text-blue-700 focus:outline-none p-2 mr-3"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">Doctor Portal</h1>
        </header>
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
          <Outlet />
        </main>
      </div>

      <ConfirmLogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
        onConfirm={handleLogout} 
      />
    </div>
  );
};

export default DoctorLayout;
