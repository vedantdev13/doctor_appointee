import { Outlet, Link, useLocation } from 'react-router-dom';
import Navbar from '../common/Navbar';
import Footer from '../common/Footer';

const PatientLayout = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/patient/dashboard' },
    { name: 'AI Assistant', path: '/patient/assistant' },
    { name: 'My Appointments', path: '/patient/appointments' },
    { name: 'My Reviews', path: '/patient/reviews' },
    { name: 'My Profile', path: '/patient/profile' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Patient Sub-Navigation */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar">
          <nav className="flex space-x-6 sm:space-x-8 min-w-max" aria-label="Patient Navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm md:text-base transition-colors ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
};

export default PatientLayout;
