import { Outlet, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';

const DoctorLayout = () => {
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans">
      <aside className="w-64 bg-blue-700 text-white flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-wide">Doctor Portal</h2>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link to="/doctor/dashboard" className="block py-3 px-4 rounded-md bg-blue-800 font-medium text-lg hover:bg-blue-600 transition-colors">
            Dashboard
          </Link>
          <Link to="/doctor/profile" className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            My Profile
          </Link>
          <Link to="/doctor/availability" className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            Availability
          </Link>
          <Link to="/doctor/appointments" className="block py-3 px-4 rounded-md font-medium text-lg hover:bg-blue-600 transition-colors">
            Appointments
          </Link>
        </nav>
        <div className="p-4">
          <button 
            onClick={handleLogout}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md transition-colors text-lg"
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default DoctorLayout;
