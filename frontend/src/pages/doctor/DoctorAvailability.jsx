import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useGetMyDoctorProfileQuery, useUpdateDoctorProfileMutation, useGetDoctorByIdQuery } from '../../features/doctor/doctorApi';
import { useUpdateDoctorAdminMutation } from '../../features/admin/adminApi';
import { toast } from 'react-hot-toast';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorAvailability = () => {
  const { id: adminDoctorId } = useParams();
  const isEditingAsAdmin = !!adminDoctorId;

  const { data: myProfile, isLoading: isMyProfileLoading, refetch: refetchMy } = useGetMyDoctorProfileQuery(undefined, { skip: isEditingAsAdmin });
  const { data: adminProfile, isLoading: isAdminProfileLoading, refetch: refetchAdmin } = useGetDoctorByIdQuery(adminDoctorId, { skip: !isEditingAsAdmin });

  const profileData = isEditingAsAdmin ? adminProfile : myProfile;
  const isProfileLoading = isEditingAsAdmin ? isAdminProfileLoading : isMyProfileLoading;
  const refetch = isEditingAsAdmin ? refetchAdmin : refetchMy;

  const [updateProfile, { isLoading: isUpdating }] = useUpdateDoctorProfileMutation();
  const [updateDoctorAdmin, { isLoading: isAdminUpdating }] = useUpdateDoctorAdminMutation();

  const [availability, setAvailability] = useState([]);
  const [newSlot, setNewSlot] = useState({
    day: 'Monday',
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
    isAvailable: true
  });

  const doctorExists = !!profileData?.data?.doctor || !!profileData?.doctor;

  useEffect(() => {
    if (doctorExists) {
      const doc = profileData?.data?.doctor || profileData?.doctor;
      setAvailability(doc.availability || []);
    }
  }, [profileData, doctorExists]);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!doctorExists) {
      toast.error('Please complete your profile first before adding availability.');
      return;
    }

    const updatedAvailability = [...availability, newSlot];
    
    try {
      if (isEditingAsAdmin) {
        await updateDoctorAdmin({ id: adminDoctorId, availability: updatedAvailability }).unwrap();
        toast.success('Availability added by Admin!');
      } else {
        await updateProfile({ availability: updatedAvailability }).unwrap();
        toast.success('Availability added successfully!');
      }
      setAvailability(updatedAvailability);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update availability');
    }
  };

  const handleDeleteSlot = async (index) => {
    const updatedAvailability = availability.filter((_, i) => i !== index);
    
    try {
      if (isEditingAsAdmin) {
        await updateDoctorAdmin({ id: adminDoctorId, availability: updatedAvailability }).unwrap();
        toast.success('Availability removed by Admin!');
      } else {
        await updateProfile({ availability: updatedAvailability }).unwrap();
        toast.success('Availability removed successfully!');
      }
      setAvailability(updatedAvailability);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to remove availability');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewSlot(prev => ({
      ...prev,
      [name]: name === 'slotDuration' ? Number(value) : value
    }));
  };

  if (isProfileLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading Availability...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-800">Manage Availability</h1>
        <p className="text-gray-500 mt-2">Set up your weekly consultation hours</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form: Add New Availability */}
        <div className="lg:col-span-1">
          <form onSubmit={handleAddSlot} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5 sticky top-6">
            <h3 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Add New Slot</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Day of the Week</label>
              <select name="day" value={newSlot.day} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500">
                {DAYS_OF_WEEK.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <input type="time" name="startTime" value={newSlot.startTime} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                <input type="time" name="endTime" value={newSlot.endTime} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slot Duration (Minutes)</label>
              <select name="slotDuration" value={newSlot.slotDuration} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500">
                <option value={15}>15 mins</option>
                <option value={30}>30 mins</option>
                <option value={60}>60 mins</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={isUpdating || isAdminUpdating}
              className="w-full py-3 mt-4 bg-green-600 text-white rounded-md font-bold text-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isUpdating || isAdminUpdating ? 'Saving...' : 'Add Availability'}
            </button>
          </form>
        </div>

        {/* Right List: Current Availability */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-800 border-b pb-2 mb-6">Current Availability</h3>
            
            {!doctorExists && (
               <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 font-medium">
                 Please go to My Profile to complete your doctor profile before setting up availability.
               </div>
            )}

            {doctorExists && availability.length === 0 && (
              <div className="text-center py-12 text-gray-500 font-medium">
                <p className="text-lg">No availability slots set up yet.</p>
                <p className="text-sm mt-1">Use the form to add your weekly consultation times.</p>
              </div>
            )}

            {availability.length > 0 && (
              <div className="space-y-4">
                {availability.map((slot, index) => (
                  <div key={index} className="flex justify-between items-center p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors bg-gray-50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6">
                      <div className="w-28">
                        <span className="font-bold text-gray-900 text-lg">{slot.day}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-gray-700 font-medium bg-white px-3 py-1 rounded shadow-sm border border-gray-100">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <span>{slot.startTime} - {slot.endTime}</span>
                      </div>
                      <div className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded mt-2 sm:mt-0">
                        {slot.slotDuration} min slots
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleDeleteSlot(index)}
                      disabled={isUpdating || isAdminUpdating}
                      className="p-2 text-red-500 hover:text-white hover:bg-red-500 rounded transition disabled:opacity-50"
                      title="Delete Slot"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default DoctorAvailability;
