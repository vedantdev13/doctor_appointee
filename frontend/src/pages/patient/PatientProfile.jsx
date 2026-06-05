import React, { useState, useEffect, useMemo } from 'react';
import { useGetMyPatientProfileQuery, useUpdatePatientProfileMutation } from '../../features/patient/patientApi';
import { useGetMeQuery } from '../../features/auth/authApi';
import { toast } from 'react-hot-toast';

const PatientProfile = () => {
  const { data: profileData, isLoading: isProfileLoading, refetch } = useGetMyPatientProfileQuery();
  const { data: meData, isLoading: isMeLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdatePatientProfileMutation();

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    profileImage: '',
    age: '',
    gender: 'Prefer not to say',
    bloodGroup: 'Unknown',
    height: '',
    weight: '',
    emergencyContact: '',
    city: '',
    address: '',
    allergies: '',
    medicalConditions: '',
  });

  const patient = profileData?.data?.patient || profileData?.patient || {};
  const user = patient.userId || meData?.data || {};
  
  // Is this an update or first time?
  // We use upsert in the backend now, so we always just call updateProfile.
  
  useEffect(() => {
    if (meData?.data || profileData) {
      setFormData({
        fullName: user.fullName || '',
        phoneNumber: user.phoneNumber || '',
        profileImage: user.profileImage || '',
        age: patient.age || '',
        gender: patient.gender || 'Prefer not to say',
        bloodGroup: patient.bloodGroup || 'Unknown',
        height: patient.height || '',
        weight: patient.weight || '',
        emergencyContact: patient.emergencyContact || '',
        city: patient.city || '',
        address: patient.address || '',
        allergies: Array.isArray(patient.allergies) ? patient.allergies.join(', ') : '',
        medicalConditions: Array.isArray(patient.medicalConditions) ? patient.medicalConditions.join(', ') : '',
      });
    }
  }, [profileData, meData]);

  // Profile Completion Calculation
  const { completionPercentage, missingFields } = useMemo(() => {
    const fieldsToEvaluate = [
      { key: 'fullName', label: 'Full Name', val: user.fullName },
      { key: 'phoneNumber', label: 'Phone Number', val: user.phoneNumber },
      { key: 'profileImage', label: 'Profile Photo', val: user.profileImage },
      { key: 'age', label: 'Age', val: patient.age },
      { key: 'gender', label: 'Gender', val: patient.gender && patient.gender !== 'Prefer not to say' ? patient.gender : null },
      { key: 'bloodGroup', label: 'Blood Group', val: patient.bloodGroup && patient.bloodGroup !== 'Unknown' ? patient.bloodGroup : null },
      { key: 'height', label: 'Height', val: patient.height },
      { key: 'weight', label: 'Weight', val: patient.weight },
      { key: 'emergencyContact', label: 'Emergency Contact', val: patient.emergencyContact },
      { key: 'city', label: 'City', val: patient.city },
      { key: 'address', label: 'Address', val: patient.address },
      { key: 'allergies', label: 'Allergies', val: patient.allergies?.length > 0 ? patient.allergies : null },
      { key: 'medicalConditions', label: 'Medical Conditions', val: patient.medicalConditions?.length > 0 ? patient.medicalConditions : null },
    ];

    let filledCount = 0;
    const missing = [];

    fieldsToEvaluate.forEach(field => {
      if (field.val !== undefined && field.val !== null && field.val !== '') {
        filledCount++;
      } else {
        missing.push(field.label);
      }
    });

    // We can't divide by 0, but fieldsToEvaluate.length is 13
    const percentage = Math.round((filledCount / fieldsToEvaluate.length) * 100);
    return { completionPercentage: percentage, missingFields: missing };
  }, [user, patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prepare payload
    const payload = {
      ...formData,
      age: formData.age ? Number(formData.age) : undefined,
      allergies: formData.allergies.split(',').map(item => item.trim()).filter(item => item),
      medicalConditions: formData.medicalConditions.split(',').map(item => item.trim()).filter(item => item),
    };

    try {
      await updateProfile(payload).unwrap();
      toast.success('Profile updated successfully!');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save profile');
    }
  };

  if (isProfileLoading || isMeLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading Profile...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 pt-8 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-200 pb-5 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Patient Profile</h1>
          <p className="text-gray-500 mt-2">Manage your personal and medical information</p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 min-w-[200px]">
          <div className="flex justify-between items-center mb-1">
            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Completion</p>
            <span className={`font-bold text-lg ${completionPercentage === 100 ? 'text-green-500' : 'text-blue-600'}`}>{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
            <div className={`h-2.5 rounded-full ${completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {missingFields.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-orange-200 bg-orange-50/30">
           <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
             <svg className="w-5 h-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
             Missing Profile Fields
           </h3>
           <p className="text-sm text-gray-600 mb-3">Complete these fields to get better medical recommendations:</p>
           <div className="flex flex-wrap gap-2">
             {missingFields.map((field, idx) => (
               <span key={idx} className="text-xs font-medium bg-white text-orange-700 px-3 py-1 rounded-full border border-orange-200 shadow-sm">
                 {field}
               </span>
             ))}
           </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-8">
        
        {/* Basic Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" value={user.email || ''} readOnly className="w-full px-4 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo URL</label>
              <input type="url" name="profileImage" value={formData.profileImage} onChange={handleChange} placeholder="https://example.com/photo.jpg" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} min="0" max="150" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </div>

        {/* Medical Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Medical Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                <option value="Unknown">Unknown</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
              <input type="text" name="height" value={formData.height} onChange={handleChange} placeholder="e.g. 5'9&quot; or 175cm" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
              <input type="text" name="weight" value={formData.weight} onChange={handleChange} placeholder="e.g. 70kg" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Allergies (comma separated)</label>
              <textarea name="allergies" value={formData.allergies} onChange={handleChange} rows="3" placeholder="e.g. Peanuts, Penicillin" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions (comma separated)</label>
              <textarea name="medicalConditions" value={formData.medicalConditions} onChange={handleChange} rows="3" placeholder="e.g. Diabetes, Hypertension" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Contact Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
              <input type="text" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} placeholder="Name & Phone" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Address</label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={isUpdating}
            className="px-8 py-3 bg-blue-600 text-white rounded-md font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isUpdating ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientProfile;
