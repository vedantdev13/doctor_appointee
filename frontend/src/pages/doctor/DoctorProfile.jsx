import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetMyDoctorProfileQuery, useUpdateDoctorProfileMutation, useCreateDoctorProfileMutation, useGetDoctorByIdQuery } from '../../features/doctor/doctorApi';
import { useUpdateDoctorAdminMutation } from '../../features/admin/adminApi';
import { useGetMeQuery } from '../../features/auth/authApi';
import { toast } from 'react-hot-toast';

const DoctorProfile = () => {
  const { id: adminDoctorId } = useParams();
  const isEditingAsAdmin = !!adminDoctorId;

  const { data: myProfile, isLoading: isMyProfileLoading, refetch: refetchMy } = useGetMyDoctorProfileQuery(undefined, { skip: isEditingAsAdmin });
  const { data: adminProfile, isLoading: isAdminProfileLoading, refetch: refetchAdmin } = useGetDoctorByIdQuery(adminDoctorId, { skip: !isEditingAsAdmin });
  
  const profileData = isEditingAsAdmin ? adminProfile : myProfile;
  const isProfileLoading = isEditingAsAdmin ? isAdminProfileLoading : isMyProfileLoading;
  const refetch = isEditingAsAdmin ? refetchAdmin : refetchMy;

  const { data: meData, isLoading: isMeLoading } = useGetMeQuery(undefined, { skip: isEditingAsAdmin });
  const [updateProfile, { isLoading: isUpdating }] = useUpdateDoctorProfileMutation();
  const [createProfile, { isLoading: isCreating }] = useCreateDoctorProfileMutation();
  const [updateDoctorAdmin, { isLoading: isAdminUpdating }] = useUpdateDoctorAdminMutation();

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    specialization: '',
    qualifications: '',
    experienceYears: '',
    consultationFee: '',
    clinicName: '',
    clinicAddress: '',
    clinicGoogleMapsLink: '',
    city: '',
    state: '',
    bio: '',
    medicalLicenseNumber: '',
    profilePhoto: '',
    certificates: [],
  });

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = () => resolve(fileReader.result);
      fileReader.onerror = (error) => reject(error);
    });
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Only JPG, JPEG, and PNG files are allowed for profile photo.');
      return;
    }
    try {
      const base64 = await convertToBase64(file);
      setFormData((prev) => ({ ...prev, profilePhoto: base64 }));
    } catch (error) {
      toast.error('Failed to process image');
    }
  };

  const handleCertificateUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    const validFiles = [];
    for (const file of files) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        toast.error(`${file.name} is not a valid format. Only JPG and PNG allowed.`);
        continue;
      }
      try {
        const base64 = await convertToBase64(file);
        validFiles.push({ name: file.name, data: base64 });
      } catch (error) {
        toast.error(`Failed to process ${file.name}`);
      }
    }

    if (validFiles.length > 0) {
      setFormData((prev) => ({
        ...prev,
        certificates: [...prev.certificates, ...validFiles]
      }));
    }
    
    // Clear the input so the same files can be selected again if removed
    e.target.value = null;
  };

  const removeCertificate = (index) => {
    setFormData((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((_, i) => i !== index)
    }));
  };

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
        clinicGoogleMapsLink: doc.clinicGoogleMapsLink || '',
        city: doc.city || '',
        state: doc.state || '',
        bio: doc.bio || '',
        medicalLicenseNumber: doc.medicalLicenseNumber || '',
        profilePhoto: doc.profilePhoto || user.profileImage || '',
        certificates: doc.certificates || [],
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
      if (isEditingAsAdmin) {
        await updateDoctorAdmin({ id: adminDoctorId, ...payload }).unwrap();
        toast.success('Doctor profile updated by Admin!');
      } else if (doctorExists) {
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

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${baseUrl}/admin/doctors/${adminDoctorId}/export/appointments`, {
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
      a.download = `Doctor_${adminDoctorId}_Appointments.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export successful');
    } catch (err) {
      toast.error('Failed to export appointments');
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
      <div className="border-b border-gray-200 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{isEditingAsAdmin ? 'Edit Doctor Profile' : 'Edit Profile'}</h1>
          <p className="text-gray-500 mt-2">Update personal and professional information</p>
        </div>
        
        {isEditingAsAdmin && (
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
             <button 
               onClick={handleExport}
               className="w-full sm:w-auto justify-center px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition shadow-sm flex items-center gap-2"
               title="Export Appointments"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
               Export
             </button>
             <Link 
               to={`/admin/doctors/${adminDoctorId}/availability`}
               className="w-full sm:w-auto justify-center flex px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition shadow-sm"
             >
               Manage Availability
             </Link>
          </div>
        )}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo Upload</label>
            <div className="flex items-center gap-4">
              {formData.profilePhoto && (
                <img src={formData.profilePhoto} alt="Profile Preview" className="w-16 h-16 rounded-full object-cover border border-gray-200" />
              )}
              <input type="file" accept=".jpg,.jpeg,.png" onChange={handleProfilePhotoUpload} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <p className="text-xs text-gray-500 mt-1">Upload a professional JPG or PNG photo.</p>
          </div>
        </div>

        {/* Degrees & Certificates Info */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">Degrees & Certificates</h3>
          <p className="text-sm text-gray-500 mb-4">Upload your medical degrees, registration certificates, fellowships, or other supporting documents.</p>
          
          <input type="file" accept=".jpg,.jpeg,.png" multiple onChange={handleCertificateUpload} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 mb-4" />
          
          {formData.certificates.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {formData.certificates.map((cert, index) => (
                <div key={index} className="relative group border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
                  <img src={cert.data || cert} alt={`Certificate ${index + 1}`} className="w-full h-32 object-cover" />
                  <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button type="button" onClick={() => removeCertificate(index)} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                  <div className="p-2 bg-gray-50 text-xs font-medium text-gray-600 truncate text-center border-t border-gray-200" title={cert.name || `Document ${index + 1}`}>
                    {cert.name || `Document ${index + 1}`}
                  </div>
                </div>
              ))}
            </div>
          )}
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
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Google Maps Link (Optional)</label>
              <input type="url" name="clinicGoogleMapsLink" value={formData.clinicGoogleMapsLink} onChange={handleChange} placeholder="Paste your Google Maps share link" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
              <p className="text-xs text-gray-500 mt-1">Patients can directly open your clinic location in Google Maps.</p>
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
            disabled={isUpdating || isCreating || isAdminUpdating}
            className="px-8 py-3 bg-blue-600 text-white rounded-md font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isUpdating || isCreating || isAdminUpdating ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;
