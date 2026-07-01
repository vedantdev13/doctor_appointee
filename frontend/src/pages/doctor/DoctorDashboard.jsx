import React, { useMemo, useState, useEffect } from 'react';
import { useGetMyDoctorProfileQuery, useUpdateDoctorProfileMutation } from '../../features/doctor/doctorApi';
import { useGetDoctorAppointmentsQuery } from '../../features/appointment/appointmentApi';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const DoctorDashboard = () => {
  const { data, isLoading, refetch } = useGetMyDoctorProfileQuery();
  const { data: apptData, isLoading: isApptLoading } = useGetDoctorAppointmentsQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateDoctorProfileMutation();

  const doctor = data?.data?.doctor || data?.doctor || {};
  const user = doctor?.userId || {};
  const doctorExists = !!doctor?._id;
  const appointments = apptData?.data?.appointments || [];

  // Real Data Extraction
  const profilePhoto = user.profileImage || doctor.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || "Doctor")}&background=EBF4FF&color=1E3A8A&size=256`;
  const name = user.fullName;
  const email = user.email;
  const phone = user.phoneNumber;
  const specialization = doctor.specialization;
  const experience = doctor.experienceYears ? `${doctor.experienceYears} Years Experience` : undefined;
  const qualifications = doctor.qualifications?.join(', ');
  const fee = doctor.consultationFee ? `₹${doctor.consultationFee}` : undefined;
  const bio = doctor.bio;
  const clinicName = doctor.clinicName;
  const clinicAddress = doctor.clinicAddress;
  const city = doctor.city;
  const state = doctor.state;
  const medicalLicenseNumber = doctor.medicalLicenseNumber;
  const availability = doctor.availability || [];
  const serverAcceptingStatus = doctor.acceptingAppointments ?? true;



  // Local state for instant UI update
  const [isAcceptingAppointments, setIsAcceptingAppointments] = useState(serverAcceptingStatus);

  // Sync local state with server state if server changes
  useEffect(() => {
    setIsAcceptingAppointments(serverAcceptingStatus);
  }, [serverAcceptingStatus]);

  // Appointment Stats
  const today = new Date().toISOString().split('T')[0];
  const todaysAppointments = appointments.filter(a => a.appointmentDate === today && ['Pending', 'Confirmed'].includes(a.status));
  const upcomingAppointments = appointments.filter(a => a.appointmentDate !== today && ['Pending', 'Confirmed'].includes(a.status));

  // Profile Completion Calculation
  const { completionPercentage, missingFields } = useMemo(() => {
    if (!doctorExists && !user.fullName) return { completionPercentage: 0, missingFields: ['Profile Not Created'] };
    
    const fieldsToEvaluate = [
      { key: 'fullName', label: 'Full Name', val: name },
      { key: 'phoneNumber', label: 'Phone Number', val: phone },
      { key: 'specialization', label: 'Specialization', val: specialization },
      { key: 'qualifications', label: 'Qualifications', val: doctor.qualifications?.length > 0 ? doctor.qualifications : null },
      { key: 'experienceYears', label: 'Experience Years', val: doctor.experienceYears },
      { key: 'consultationFee', label: 'Consultation Fee', val: doctor.consultationFee },
      { key: 'clinicName', label: 'Clinic Name', val: clinicName },
      { key: 'clinicAddress', label: 'Clinic Address', val: clinicAddress },
      { key: 'city', label: 'City', val: city },
      { key: 'state', label: 'State', val: state },
      { key: 'bio', label: 'Bio', val: bio },
      { key: 'profilePhoto', label: 'Profile Photo', val: user.profileImage || doctor.profilePhoto },
      { key: 'availability', label: 'Availability', val: availability.length > 0 ? availability : null },
      { key: 'medicalLicenseNumber', label: 'Medical License Number', val: medicalLicenseNumber },
    ];

    let filledCount = 0;
    const missing = [];

    fieldsToEvaluate.forEach(field => {
      // Check if value exists and is not an empty string or empty array
      if (field.val !== undefined && field.val !== null && field.val !== '') {
        filledCount++;
      } else {
        missing.push(field.label);
      }
    });

    const percentage = Math.round((filledCount / fieldsToEvaluate.length) * 100);
    return { completionPercentage: percentage, missingFields: missing };
  }, [name, phone, specialization, doctor.qualifications, doctor.experienceYears, doctor.consultationFee, clinicName, clinicAddress, city, state, bio, user.profileImage, doctor.profilePhoto, availability, medicalLicenseNumber, doctorExists]);

  const handleToggleAccepting = async () => {
    console.log('Toggle clicked. Current UI state:', isAcceptingAppointments, 'Server state:', serverAcceptingStatus);
    
    if (!doctorExists) {
      toast.error('Please complete your profile first.');
      return;
    }
    
    // Optimistic UI update
    const newStatus = !isAcceptingAppointments;
    setIsAcceptingAppointments(newStatus);
    console.log('Optimistic update. New UI state:', newStatus);

    try {
      console.log('Sending API request with payload:', { acceptingAppointments: newStatus });
      await updateProfile({ acceptingAppointments: newStatus }).unwrap();
      toast.success(`You are now ${newStatus ? 'accepting' : 'not accepting'} appointments.`);
      console.log('API request successful. Refetching dashboard data.');
      refetch();
    } catch (err) {
      console.error('API request failed:', err);
      // Revert optimistic update
      setIsAcceptingAppointments(!newStatus);
      toast.error('Failed to update status');
    }
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${import.meta.env.VITE_API_URL}/doctors/export/appointments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Appointments_Export.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export successful');
    } catch (err) {
      toast.error('Failed to export appointments');
    }
  };

  const getDayAvailability = (dayName) => {
    const slots = availability.filter(a => a.day === dayName);
    if (slots.length === 0) return null;
    // Just display the first block for simplicity, or join them
    return slots.map(s => `${s.startTime} - ${s.endTime}`).join(', ');
  };

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  if (isLoading || isApptLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-5 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Doctor Dashboard</h1>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
          {doctorExists && (
            <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-gray-700 font-medium">Accepting Appointments</span>
              <button 
                onClick={handleToggleAccepting}
                disabled={isUpdating}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isAcceptingAppointments ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAcceptingAppointments ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-3">
            <button 
              onClick={handleExport}
              className="w-full sm:w-auto justify-center px-6 py-2.5 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition shadow-sm flex items-center gap-2"
              title="Download your appointment records for the last 3 months"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Export Data
            </button>
            <Link to="/doctor/profile" className="w-full sm:w-auto justify-center flex px-6 py-2.5 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition shadow-sm">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
          <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-1">Today's Appointments</p>
          <p className="text-3xl font-bold text-gray-900">{todaysAppointments.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
          <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-1">Upcoming Appointments</p>
          <p className="text-3xl font-bold text-gray-900">{upcomingAppointments.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
          <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-1">Available Slots</p>
          <p className="text-3xl font-bold text-gray-900">{availability.length}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
          <div className="flex justify-between items-center mb-1">
            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Profile Completion</p>
            <span className={`font-bold text-lg ${completionPercentage === 100 ? 'text-green-500' : 'text-blue-600'}`}>{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
            <div className={`h-2.5 rounded-full ${completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 flex flex-col items-center text-center">
            <img 
              src={profilePhoto} 
              alt="Doctor Profile" 
              className="w-40 h-40 rounded-full object-cover border-4 border-blue-50 mb-5 shadow-sm bg-gray-50" 
            />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{name || 'Doctor Name'}</h2>
            <p className="text-blue-700 font-semibold text-lg mb-4">{specialization || 'Specialization Pending'}</p>
            
            {doctorExists && (
              <div className="flex items-center gap-2 mt-2 bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-100">
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-bold text-gray-900">{doctor.averageRating || '0.0'}</span>
                <span className="text-gray-500 text-sm">({doctor.totalReviews || 0} Reviews)</span>
              </div>
            )}
          </div>
          
          {/* Completion Widget */}
          {missingFields.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-orange-200 bg-orange-50/30">
               <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                 <svg className="w-5 h-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                 Missing Profile Fields
               </h3>
               <p className="text-sm text-gray-600 mb-3">Complete your profile to increase visibility to patients.</p>
               <ul className="space-y-1">
                 {missingFields.map((field, idx) => (
                   <li key={idx} className="text-sm font-medium text-gray-700 flex items-center">
                     <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mr-2"></span>
                     {field}
                   </li>
                 ))}
               </ul>
            </div>
          )}
        </div>

        {/* Right Column - Calendars & Appointments */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Availability Calendar */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col">
              <div className="flex justify-between items-center mb-5 border-b pb-2">
                <h3 className="text-xl font-bold text-gray-800">Weekly Availability</h3>
                <Link to="/doctor/availability" className="text-blue-600 hover:text-blue-800 text-sm font-bold">Manage</Link>
              </div>
              
              <div className="space-y-3 flex-1">
                {weekDays.map(day => {
                  const hours = getDayAvailability(day);
                  return (
                    <div key={day} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                      <span className="font-medium text-gray-700">{day}</span>
                      {hours ? (
                        <span className="text-gray-900 bg-blue-50 px-2 py-1 rounded text-sm font-medium">{hours}</span>
                      ) : (
                        <span className="text-gray-400 font-bold text-sm bg-gray-100 px-2 py-1 rounded">OFF</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Appointments Widget */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col">
              <div className="flex justify-between items-center mb-5 border-b pb-2">
                <h3 className="text-xl font-bold text-gray-800">Recent & Upcoming Appointments</h3>
                <Link to="/doctor/appointments" className="text-blue-600 hover:text-blue-800 text-sm font-bold">View All</Link>
              </div>
              
              <div className="flex-1 flex flex-col min-h-[200px]">
                {([...todaysAppointments, ...upcomingAppointments]).length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                    <div className="bg-gray-50 p-4 rounded-full mb-4">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                    <p className="text-gray-800 font-bold text-lg mb-1">No upcoming appointments</p>
                    <p className="text-gray-500 text-sm">When patients book slots, they will appear here automatically.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {[...todaysAppointments, ...upcomingAppointments].slice(0, 5).map((appt) => (
                      <div key={appt._id} className="py-3 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-gray-900">{appt.patientId?.fullName || 'Patient'}</p>
                          <p className="text-sm text-gray-500">{appt.appointmentDate} at {appt.timeSlot}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold border ${appt.status === 'Confirmed' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                          {appt.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Clinic & Professional Preview */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
             <h3 className="text-xl font-bold text-gray-800 mb-5 border-b pb-2">Professional Details</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Clinic Name</p>
                  <p className="font-semibold text-gray-900">{clinicName || <span className="text-gray-400 italic">Not provided</span>}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Consultation Fee</p>
                  <p className="font-semibold text-green-700">{fee || <span className="text-gray-400 italic">Not provided</span>}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Qualifications</p>
                  <p className="font-semibold text-gray-900">{qualifications || <span className="text-gray-400 italic">Not provided</span>}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Experience</p>
                  <p className="font-semibold text-gray-900">{experience || <span className="text-gray-400 italic">Not provided</span>}</p>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
