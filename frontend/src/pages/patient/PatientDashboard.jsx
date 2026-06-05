import React from 'react';
import { useSelector } from 'react-redux';
import { useGetPatientAppointmentsQuery } from '../../features/appointment/appointmentApi';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const PatientDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { data, isLoading } = useGetPatientAppointmentsQuery();

  const appointments = data?.data?.appointments || [];
  
  // Calculate stats from real data
  const totalBookings = appointments.length;
  const upcomingAppointments = appointments.filter(a => ['Pending', 'Confirmed'].includes(a.status));
  const completedAppointments = appointments.filter(a => a.status === 'Completed').length;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 rounded-2xl shadow-lg p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.fullName?.split(' ')[0]}!</h1>
          <p className="text-blue-100 text-lg">Manage your health journey and upcoming consultations.</p>
        </div>
        <Link to="/doctors">
          <button className="bg-white text-blue-700 px-6 py-3 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors shadow-md whitespace-nowrap">
            Book Appointment
          </button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Upcoming Appointments</p>
            <p className="text-3xl font-bold text-gray-900">{upcomingAppointments.length}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Completed Visits</p>
            <p className="text-3xl font-bold text-gray-900">{completedAppointments}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Bookings</p>
            <p className="text-3xl font-bold text-gray-900">{totalBookings}</p>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Your Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sm font-bold text-blue-600 hover:text-blue-800">
            View All
          </Link>
        </div>
        
        <div className="p-0">
          {upcomingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              <p className="text-gray-500 text-lg">No upcoming appointments scheduled.</p>
              <Link to="/doctors">
                <Button variant="primary" className="mt-4">Find a Doctor</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {upcomingAppointments.slice(0, 3).map(appointment => {
                const doctorName = appointment.doctorId?.userId?.fullName || 'Doctor';
                const photo = appointment.doctorId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}`;
                
                return (
                  <div key={appointment._id} className="p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-gray-50 transition-colors">
                    <div className="flex-shrink-0">
                      <img src={photo} alt={doctorName} className="w-16 h-16 rounded-full object-cover border border-gray-200" />
                    </div>
                    <div className="flex-grow text-center sm:text-left">
                      <h3 className="text-lg font-bold text-gray-900">{doctorName}</h3>
                      <p className="text-sm text-blue-600 font-medium mb-1">{appointment.doctorId?.specialization}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 justify-center sm:justify-start">
                        <span className="flex items-center"><svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>{appointment.appointmentDate}</span>
                        <span className="flex items-center"><svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>{appointment.timeSlot}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 flex gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        appointment.status === 'Confirmed' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
