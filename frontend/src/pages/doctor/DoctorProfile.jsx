import React, { useState, useEffect } from 'react';
import { useGetMyDoctorProfileQuery, useUpdateDoctorProfileMutation, useCreateDoctorProfileMutation } from '../../features/doctor/doctorApi';
import { useGetMeQuery } from '../../features/auth/authApi';
import { toast } from 'react-hot-toast';

const DoctorProfile = () => {
  const { data: profileData, isLoading: isProfileLoading, refetch } = useGetMyDoctorProfileQuery();
  const { data: meData, isLoading: isMeLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateDoctorProfileMutation();
  const [createProfile, { isLoading: isCreating }] = useCreateDoctorProfileMutation();

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    specialization: '',
    qualifications: '',
    experienceYears: '',
    consultationFee: '',
    clinicName: '',
    clinicAddress: '',
    city: '',
    state: '',
    bio: '',
    medicalLicenseNumber: '',
    profilePhoto: '',
  });

  const doctorExists = !!profileData?.data?.doctor || !!profileData?.doctor;

  useEffect(() => {
    if (meData?.data) {
      setFormData((prev) => ({
        ...prev,
        fullName: meData.data.fullName || '',
        phoneNumber: meData.data.phoneNumber || '',
      }));
    }
  }, [meData]);

  useEffect(() => {
    if (doctorExists) {
      const doc = profileData?.data?.doctor || profileData?.doctor;
      const user = doc.userId || {};
      
      setFormData({
        fullName: user.fullName || meData?.data?.fullName || '',
        phoneNumber: user.phoneNumber || meData?.data?.phoneNumber || '',
        specialization: doc.specialization || '',
        qualifications: doc.qualifications ? doc.qualifications.join(', ') : '',
        experienceYears: doc.experienceYears || '',
        consultationFee: doc.consultationFee || '',
        clinicName: doc.clinicName || '',
        clinicAddress: doc.clinicAddress || '',
        city: doc.city || '',
        state: doc.state || '',
        bio: doc.bio || '',
        medicalLicenseNumber: doc.medicalLicenseNumber || '',
        profilePhoto: doc.profilePhoto || user.profileImage || '',
      });
    }
  }, [profileData, doctorExists, meData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prepare payload
    const payload = {
      ...formData,
      qualifications: formData.qualifications.split(',').map(q => q.trim()).filter(q => q),
      experienceYears: Number(formData.experienceYears),
      consultationFee: Number(formData.consultationFee),
    };

    try {
      if (doctorExists) {
        await updateProfile(payload).unwrap();
        toast.success('Profile updated successfully!');
      } else {
        await createProfile(payload).unwrap();
        toast.success('Profile created successfully!');
      }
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
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-800">Edit Profile</h1>
        <p className="text-gray-500 mt-2">Update your personal and professional information</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-8">
        
        {/* Personal Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Professional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required placeholder="e.g. Cardiologist" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medical License Number (Optional)</label>
              <input type="text" name="medicalLicenseNumber" value={formData.medicalLicenseNumber} onChange={handleChange} placeholder="e.g. MD-12345" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (comma separated)</label>
              <input type="text" name="qualifications" value={formData.qualifications} onChange={handleChange} required placeholder="e.g. MBBS, MD" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
              <input type="number" name="experienceYears" value={formData.experienceYears} onChange={handleChange} required min="0" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (₹)</label>
              <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleChange} required min="0" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">About Doctor (Bio)</label>
            <textarea name="bio" value={formData.bio} onChange={handleChange} rows="4" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="Write a short biography..."></textarea>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo URL</label>
            <input type="url" name="profilePhoto" value={formData.profilePhoto} onChange={handleChange} placeholder="https://example.com/photo.jpg" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            <p className="text-xs text-gray-500 mt-1">Provide a public URL for your profile image.</p>
          </div>
        </div>

        {/* Clinic Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Clinic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Name</label>
              <input type="text" name="clinicName" value={formData.clinicName} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Address</label>
              <input type="text" name="clinicAddress" value={formData.clinicAddress} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input type="text" name="state" value={formData.state} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={isUpdating || isCreating}
            className="px-8 py-3 bg-blue-600 text-white rounded-md font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isUpdating || isCreating ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;
