import React, { useState } from 'react';
import { useGetDoctorAppointmentsQuery, useUpdateAppointmentStatusMutation } from '../../features/appointment/appointmentApi';
import { toast } from 'react-hot-toast';

const DoctorAppointments = () => {
  const { data, isLoading } = useGetDoctorAppointmentsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAppointmentStatusMutation();
  const [activeTab, setActiveTab] = useState('Upcoming');

  const appointments = data?.data?.appointments || [];

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(`Appointment marked as ${status}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status');
    }
  };

  const getFilteredAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    
    switch (activeTab) {
      case 'Today':
        return appointments.filter(a => a.appointmentDate === today && ['Pending', 'Confirmed'].includes(a.status));
      case 'Upcoming':
        return appointments.filter(a => a.appointmentDate !== today && ['Pending', 'Confirmed'].includes(a.status));
      case 'Completed':
        return appointments.filter(a => a.status === 'Completed');
      case 'Cancelled':
        return appointments.filter(a => a.status === 'Cancelled');
      default:
        return appointments;
    }
  };

  const filteredAppointments = getFilteredAppointments();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading appointments...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 space-y-8">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-800">My Appointments</h1>
        <p className="text-gray-500 mt-2">Manage your patient consultations and schedule</p>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto space-x-2 border-b border-gray-200 scrollbar-hide">
        {['Today', 'Upcoming', 'Completed', 'Cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap py-3 px-6 text-sm font-semibold rounded-t-lg transition-colors ${
              activeTab === tab
                ? 'bg-white text-blue-700 border-t border-l border-r border-gray-200 -mb-px shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-6">
        {filteredAppointments.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border border-gray-200 text-center shadow-sm">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No {activeTab.toLowerCase()} appointments</h3>
            <p className="text-gray-500">There are no appointments in this category.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredAppointments.map(appointment => {
              const patientName = appointment.patientId?.fullName || 'Unknown Patient';
              const photo = appointment.patientId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(patientName)}`;

              return (
                <div key={appointment._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-4">
                      <img src={photo} alt={patientName} className="w-14 h-14 rounded-full object-cover border border-gray-200" />
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{patientName}</h3>
                        <p className="text-sm text-gray-500">Phone: {appointment.patientId?.phoneNumber || 'N/A'}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      appointment.status === 'Confirmed' ? 'bg-green-100 text-green-800 border-green-200' : 
                      appointment.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                      appointment.status === 'Completed' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                      'bg-red-100 text-red-800 border-red-200'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>

                  <div className="flex-grow space-y-3 mb-6">
                    <div className="flex items-center text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                      <div className="flex-1">
                        <span className="font-bold block text-gray-500 text-xs uppercase mb-1">Date</span>
                        <span className="font-semibold">{appointment.appointmentDate}</span>
                      </div>
                      <div className="flex-1 border-l border-gray-200 pl-4">
                        <span className="font-bold block text-gray-500 text-xs uppercase mb-1">Time</span>
                        <span className="font-semibold">{appointment.timeSlot}</span>
                      </div>
                    </div>
                    {appointment.notes && (
                      <div className="text-sm text-gray-600 italic bg-blue-50 p-3 rounded-lg border border-blue-100">
                        " {appointment.notes} "
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {['Today', 'Upcoming'].includes(activeTab) && ['Pending', 'Confirmed'].includes(appointment.status) && (
                    <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                      {appointment.status === 'Pending' && (
                        <button 
                          onClick={() => handleStatusUpdate(appointment._id, 'Confirmed')}
                          disabled={isUpdating}
                          className="flex-1 py-2 bg-green-50 text-green-700 font-bold border border-green-200 rounded-lg hover:bg-green-100 transition"
                        >
                          Accept
                        </button>
                      )}
                      {appointment.status === 'Confirmed' && (
                        <button 
                          onClick={() => handleStatusUpdate(appointment._id, 'Completed')}
                          disabled={isUpdating}
                          className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
                        >
                          Mark Completed
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to reject/cancel this appointment?')) {
                            handleStatusUpdate(appointment._id, 'Cancelled');
                          }
                        }}
                        disabled={isUpdating}
                        className="flex-1 py-2 bg-red-50 text-red-600 font-bold border border-red-200 rounded-lg hover:bg-red-100 transition"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;
