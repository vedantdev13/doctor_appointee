import React, { useState } from 'react';
import { useGetPatientAppointmentsQuery, useUpdateAppointmentStatusMutation } from '../../features/appointment/appointmentApi';
import { useSubmitReviewMutation } from '../../features/review/reviewApi';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const PatientAppointments = () => {
  const { data, isLoading } = useGetPatientAppointmentsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAppointmentStatusMutation();
  const [submitReview, { isLoading: isSubmittingReview }] = useSubmitReviewMutation();
  
  const [activeTab, setActiveTab] = useState('Upcoming');
  
  // Review state
  const [reviewingAppointmentId, setReviewingAppointmentId] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const appointments = data?.data?.appointments || [];

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    
    try {
      await updateStatus({ id, status: 'Cancelled', cancellationReason: 'Cancelled by patient' }).unwrap();
      toast.success('Appointment cancelled successfully');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to cancel appointment');
    }
  };

  const handleReviewSubmit = async (appointmentId) => {
    if (!rating) {
      toast.error('Please provide a rating');
      return;
    }
    
    try {
      await submitReview({ appointmentId, rating, reviewText }).unwrap();
      toast.success('Review submitted successfully!');
      setReviewingAppointmentId(null);
      setRating(5);
      setReviewText('');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit review');
    }
  };

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case 'Upcoming':
        return appointments.filter(a => ['Pending', 'Confirmed'].includes(a.status));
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
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-5 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
          <p className="text-gray-500 mt-2">View and manage your medical appointments</p>
        </div>
        <Link to="/doctors">
          <Button variant="primary" className="mt-4 md:mt-0 shadow-md">Book New Appointment</Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto space-x-2 border-b border-gray-200 scrollbar-hide">
        {['Upcoming', 'Completed', 'Cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setReviewingAppointmentId(null);
            }}
            className={`py-3 px-6 text-sm font-semibold rounded-t-lg transition-colors ${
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
            <p className="text-gray-500">You don't have any appointments in this category right now.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAppointments.map(appointment => {
              const doctor = appointment.doctorId;
              const doctorName = doctor?.userId?.fullName || 'Unknown Doctor';
              const photo = doctor?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}`;

              const getStatusColor = (status) => {
                switch(status) {
                  case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
                  case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
                  case 'Completed': return 'bg-blue-100 text-blue-800 border-blue-200';
                  case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
                  default: return 'bg-gray-100 text-gray-800 border-gray-200';
                }
              };

              const isReviewing = reviewingAppointmentId === appointment._id;

              return (
                <div key={appointment._id} className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-6 pb-4">
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                      <span className="text-sm font-bold text-gray-900">₹{appointment.consultationFee}</span>
                    </div>

                    <div className="flex items-center gap-4 mb-5 border-b border-gray-100 pb-5">
                      <img src={photo} alt={doctorName} className="w-16 h-16 rounded-full object-cover border border-gray-200" />
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{doctorName}</h3>
                        <p className="text-sm text-blue-600 font-medium">{doctor?.specialization}</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-2">
                      <div className="flex items-center text-sm text-gray-700">
                        <svg className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        <span className="font-semibold mr-1">Date:</span> {appointment.appointmentDate}
                      </div>
                      <div className="flex items-center text-sm text-gray-700">
                        <svg className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <span className="font-semibold mr-1">Time:</span> {appointment.timeSlot}
                      </div>
                    </div>
                  </div>

                  {isReviewing ? (
                    <div className="bg-gray-50 p-6 border-t border-gray-200 mt-auto">
                      <h4 className="font-bold text-gray-800 mb-3 text-sm uppercase">Write a Review</h4>
                      <div className="flex gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                            <svg className={`w-6 h-6 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </button>
                        ))}
                      </div>
                      <textarea 
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="How was your experience?"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm mb-3"
                        rows="3"
                      />
                      <div className="flex gap-2">
                        <Button variant="primary" onClick={() => handleReviewSubmit(appointment._id)} disabled={isSubmittingReview} className="flex-1 py-2 text-sm">
                          {isSubmittingReview ? 'Submitting...' : 'Submit'}
                        </Button>
                        <Button variant="secondary" onClick={() => setReviewingAppointmentId(null)} className="flex-1 py-2 text-sm">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 pt-0 mt-auto flex flex-col sm:flex-row gap-3">
                      <Link to={`/doctors/${doctor?._id}`} className="flex-1">
                        <Button variant="secondary" className="w-full text-sm py-2">View Doctor</Button>
                      </Link>
                      
                      {['Pending', 'Confirmed'].includes(appointment.status) && (
                        <Button 
                          variant="secondary" 
                          onClick={() => handleCancel(appointment._id)}
                          disabled={isUpdating}
                          className="flex-1 text-sm py-2 bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                        >
                          Cancel
                        </Button>
                      )}
                      
                      {appointment.status === 'Completed' && (
                        <Button 
                          variant="primary" 
                          onClick={() => setReviewingAppointmentId(appointment._id)}
                          className="flex-1 text-sm py-2"
                        >
                          Review
                        </Button>
                      )}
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

export default PatientAppointments;
