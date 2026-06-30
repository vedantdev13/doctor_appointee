import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';

const DoctorCard = ({ doctor }) => {
  // Safe default values
  const name = doctor?.userId?.fullName || 'Doctor Name';
  const spec = doctor?.specialization || 'Specialization';
  const exp = doctor?.experienceYears || 0;
  const clinic = doctor?.clinicName || 'Clinic';
  const city = doctor?.city || 'City';
  const state = doctor?.state || '';
  const location = state ? `${city}, ${state}` : city;
  const fee = doctor?.consultationFee || 0;

  const photo = doctor?.userId?.profileImage || doctor?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=EBF4FF&color=1E3A8A`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
      {/* Profile Image */}
      <div className="flex-shrink-0 flex justify-center md:block">
        <img src={photo} alt={name} className="w-24 h-24 rounded-full object-cover border border-gray-200" />
      </div>
      
      {/* Info */}
      <div className="flex-grow">
        <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{name}</h3>
            <p className="text-lg text-blue-600 font-medium">{spec}</p>
          </div>
          <div className="mt-2 md:mt-0 text-left md:text-right">
            <p className="text-lg font-bold text-green-700">₹{fee}</p>
            <p className="text-sm text-gray-500">per consultation</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-md text-gray-700">
          <p><span className="font-semibold text-gray-900">Experience:</span> {exp} Years</p>
          <p>
            <span className="font-semibold text-gray-900">Rating:</span>{' '}
            {doctor.totalReviews > 0 ? (
              <span className="bg-yellow-50 px-2 py-0.5 rounded text-sm text-yellow-700 border border-yellow-200 font-bold">
                ★ {doctor.averageRating} <span className="text-gray-500 font-normal ml-1">({doctor.totalReviews})</span>
              </span>
            ) : (
              <span className="bg-gray-100 px-2 py-0.5 rounded text-sm text-gray-600 font-medium border border-gray-200">No Reviews Yet</span>
            )}
          </p>
          <p><span className="font-semibold text-gray-900">Clinic:</span> {clinic}</p>
          <p><span className="font-semibold text-gray-900">Location:</span> {location}</p>
        </div>

        <div className="mt-6 flex justify-end">
          <Link to={`/doctors/${doctor?._id}`}>
            <Button variant="primary">View Profile</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
