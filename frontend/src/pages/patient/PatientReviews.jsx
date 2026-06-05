import React from 'react';
import { useGetPatientReviewsQuery } from '../../features/review/reviewApi';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const PatientReviews = () => {
  const { data, isLoading } = useGetPatientReviewsQuery();
  const reviews = data?.data?.reviews || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading your reviews...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-5 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Reviews</h1>
          <p className="text-gray-500 mt-2">Feedback you've provided for past consultations</p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-gray-200 text-center shadow-sm">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No reviews written yet</h3>
          <p className="text-gray-500 mb-6">You can write reviews for completed appointments from the Appointments page.</p>
          <Link to="/patient/appointments">
            <Button variant="primary">View Completed Appointments</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const doctor = review.doctorId;
            const doctorName = doctor?.userId?.fullName || 'Doctor';
            const photo = doctor?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}`;

            return (
              <div key={review._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                  <img src={photo} alt={doctorName} className="w-14 h-14 rounded-full object-cover border border-gray-200" />
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{doctorName}</h3>
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-grow">
                  <p className="text-gray-700 italic text-sm">
                    "{review.reviewText || 'No comment provided'}"
                  </p>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 font-medium">
                  Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PatientReviews;
