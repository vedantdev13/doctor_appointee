import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetDoctorByIdQuery } from '../../features/doctor/doctorApi';
import { 
  useBookAppointmentMutation, 
  useGetBookedSlotsQuery, 
  useCreateRazorpayOrderMutation, 
  useVerifyPaymentMutation 
} from '../../features/appointment/appointmentApi';
import { useGetDoctorReviewsQuery } from '../../features/review/reviewApi';
import { toast } from 'react-hot-toast';
import Button from '../../components/common/Button';

const DoctorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');

  const { data, isLoading, error } = useGetDoctorByIdQuery(id);
  const doctor = data?.data?.doctor || data?.doctor;

  const { data: reviewsData } = useGetDoctorReviewsQuery(id, { skip: !id });
  const reviews = reviewsData?.data?.reviews || [];

  const [createRazorpayOrder] = useCreateRazorpayOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // Generate next 7 days for the date picker
  const availableDates = useMemo(() => {
    const dates = [];
    for (let i = 1; i <= 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateString = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      dates.push({ dateString, dayName });
    }
    return dates;
  }, []);

  // Fetch booked slots for the selected date
  const { data: bookedSlotsData } = useGetBookedSlotsQuery(
    { doctorId: id, date: selectedDate },
    { skip: !selectedDate }
  );
  const bookedSlots = bookedSlotsData?.data?.bookedSlots || [];

  // Get configuration for the selected day of week
  const dayConfig = useMemo(() => {
    if (!selectedDate || !doctor?.availability) return null;
    const dateObj = new Date(selectedDate);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    return doctor.availability.find(a => a.day === dayName && a.isAvailable);
  }, [selectedDate, doctor]);

  // Generate time slots based on doctor's availability and day config
  const generatedSlots = useMemo(() => {
    if (!dayConfig) return [];
    
    const slots = [];
    const start = new Date(`${selectedDate}T${dayConfig.startTime}`);
    const end = new Date(`${selectedDate}T${dayConfig.endTime}`);
    const durationMs = dayConfig.slotDuration * 60000;

    let current = start;
    while (current < end) {
      const timeString = current.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
      slots.push(timeString);
      current = new Date(current.getTime() + durationMs);
    }
    return slots;
  }, [dayConfig, selectedDate]);

  const handleBook = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book an appointment');
      navigate('/login');
      return;
    }
    if (!user) {
      toast.error('Session expired or invalid. Please log in again.');
      navigate('/login');
      return;
    }
    if (user.role !== 'patient') {
      toast.error('Only patients can book appointments');
      return;
    }
    if (!selectedDate || !selectedSlot) {
      toast.error('Please select both date and time slot');
      return;
    }

    setIsPaymentProcessing(true);

    try {
      // 1. Create Order
      const orderResponse = await createRazorpayOrder({ doctorId: id }).unwrap();
      const orderData = orderResponse.data;

      // 2. Open Razorpay Checkout
      const options = {
        key: 'rzp_test_T6KTH3OVWt94D8', // Normally this would come from an API or env
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'HealthCare+',
        description: 'Appointment Booking Fee',
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            // 3. Verify Payment
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentData: {
                doctorId: id,
                appointmentDate: selectedDate,
                timeSlot: selectedSlot,
                notes: ''
              }
            }).unwrap();

            toast.success('Appointment booked successfully!');
            setShowSuccessPopup(true);
            setIsPaymentProcessing(false);
          } catch (err) {
            toast.error(err?.data?.message || 'Payment verification failed');
            setIsPaymentProcessing(false);
          }
        },
        prefill: {
          name: user.fullName,
          email: user.email,
        },
        theme: {
          color: '#1E3A8A'
        },
        modal: {
          ondismiss: function () {
            toast.error('Payment cancelled');
            setIsPaymentProcessing(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toast.error('Payment failed. Please try again.');
        setIsPaymentProcessing(false);
      });
      rzp.open();

    } catch (err) {
      toast.error(err?.data?.message || 'Failed to initialize payment');
      setIsPaymentProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading details...</div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl text-red-500 font-bold">Doctor not found</div>
      </div>
    );
  }

  const name = doctor?.userId?.fullName || 'Doctor Name';
  const photo = doctor?.userId?.profileImage || doctor?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=EBF4FF&color=1E3A8A`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col md:flex-row gap-8">
        
        {/* Doctor Info Sidebar */}
        <div className="w-full md:w-1/3 flex flex-col items-center md:items-start text-center md:text-left">
          <img src={photo} alt={name} className="w-48 h-48 rounded-full object-cover border-4 border-blue-50 shadow-md mb-6" />
          <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
          <p className="text-xl text-blue-600 font-medium mb-3">{doctor.specialization}</p>
          
          <div className="flex items-center gap-2 mb-6 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-100">
            <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-bold text-gray-900">{doctor.averageRating || '0.0'}</span>
            <span className="text-gray-500 text-sm">({doctor.totalReviews || 0} Reviews)</span>
          </div>
          
          <div className="w-full space-y-3 text-gray-700">
            <p className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-900">Experience:</span> {doctor.experienceYears} Years
            </p>
            <p className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-900">Consultation Fee:</span> <span className="font-bold text-green-600">₹{doctor.consultationFee}</span>
            </p>
            <p className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-900">Clinic:</span> {doctor.clinicName}
            </p>
            <p className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-900">Location:</span> {doctor.clinicAddress}, {doctor.city}{doctor.state ? `, ${doctor.state}` : ''}
            </p>
          </div>

          {doctor.clinicGoogleMapsLink && (
            <div className="mt-4 w-full">
              <a 
                href={doctor.clinicGoogleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border-2 border-blue-100 text-blue-700 hover:bg-blue-50 hover:border-blue-200 rounded-lg font-semibold transition-colors shadow-sm"
              >
                <span role="img" aria-label="map pin">📍</span> View Clinic on Google Maps
              </a>
            </div>
          )}
          
          {doctor.bio && (
            <div className="mt-6 text-sm text-gray-600 italic bg-gray-50 p-4 rounded-lg w-full">
              "{doctor.bio}"
            </div>
          )}
        </div>

        {/* Booking Section */}
        <div className="w-full md:w-2/3 md:pl-8 md:border-l border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Book Appointment</h2>

          {!doctor.acceptingAppointments ? (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg font-medium border border-red-100">
              This doctor is currently not accepting new appointments.
            </div>
          ) : (
            <div className="space-y-8">
              {/* Date Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">1. Select Date</label>
                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                  {availableDates.map(({ dateString, dayName }) => {
                    // Check if doctor works on this day
                    const isWorkingDay = doctor.availability?.some(a => a.day === dayName && a.isAvailable);
                    
                    return (
                      <button
                        key={dateString}
                        disabled={!isWorkingDay}
                        onClick={() => {
                          setSelectedDate(dateString);
                          setSelectedSlot('');
                        }}
                        className={`flex-shrink-0 flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all min-w-[80px]
                          ${selectedDate === dateString 
                            ? 'border-blue-600 bg-blue-50' 
                            : isWorkingDay 
                              ? 'border-gray-200 bg-white hover:border-blue-300' 
                              : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                          }`}
                      >
                        <span className="text-xs font-semibold text-gray-500 uppercase">{dayName.slice(0, 3)}</span>
                        <span className={`text-xl font-bold ${selectedDate === dateString ? 'text-blue-700' : 'text-gray-900'}`}>
                          {dateString.split('-')[2]}
                        </span>
                        <span className="text-xs text-gray-500">{dateString.split('-')[1]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Time Selection */}
              {selectedDate && (
                <div className="animate-fade-in-up">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">2. Select Time</label>
                  {!dayConfig ? (
                    <p className="text-gray-500 italic">Doctor is not available on this date.</p>
                  ) : generatedSlots.length === 0 ? (
                    <p className="text-gray-500 italic">No slots generated for this configuration.</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {generatedSlots.map(slot => {
                        const isBooked = bookedSlots.includes(slot);
                        return (
                          <button
                            key={slot}
                            disabled={isBooked}
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all
                              ${isBooked 
                                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                                : selectedSlot === slot
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500 hover:text-blue-600'
                              }
                            `}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Payment Summary */}
              {selectedDate && selectedSlot && (
                <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 animate-fade-in-up">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 border-b border-blue-200 pb-2">Payment Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Total Consultation Fee:</span>
                      <span className="font-semibold text-gray-900">₹{doctor.consultationFee}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Remaining Amount (Pay at Clinic):</span>
                      <span className="font-semibold text-gray-900">₹{doctor.consultationFee - Math.round(doctor.consultationFee * 0.3)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-blue-700 mt-2 pt-2 border-t border-blue-200">
                      <span>Booking Amount (Pay Now):</span>
                      <span>₹{Math.round(doctor.consultationFee * 0.3)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action */}
              <div className="pt-6 mt-6 border-t border-gray-100 flex justify-end">
                <Button 
                  variant="primary" 
                  size="lg" 
                  onClick={handleBook} 
                  disabled={isPaymentProcessing || !selectedDate || !selectedSlot}
                  className="w-full sm:w-auto px-10"
                >
                  {isPaymentProcessing ? 'Processing Payment...' : 'Pay & Book Appointment'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Patient Reviews</h2>
        
        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            <p className="text-gray-500 font-medium">No reviews yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map(review => {
              const patientName = review.patientId?.fullName || 'Anonymous';
              const patientPhoto = review.patientId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(patientName)}`;
              
              return (
                <div key={review._id} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <img src={patientPhoto} alt={patientName} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{patientName}</p>
                        <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm italic">"{review.reviewText || 'No comment'}"</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center transform animate-fade-in-up">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Appointment Booked Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your appointment has been confirmed successfully.
            </p>
            <div className="bg-blue-50 text-blue-800 text-sm p-4 rounded-lg mb-6 text-left border border-blue-100">
              <p className="flex items-start gap-2">
                <span className="text-xl">📧</span>
                <span>Please check your email for your appointment details, payment confirmation, doctor information, date and time.</span>
              </p>
            </div>
            <p className="text-sm text-gray-500 mb-6 font-medium">
              Thank you for choosing our healthcare platform.
            </p>
            <Button 
              variant="primary" 
              className="w-full"
              onClick={() => {
                setShowSuccessPopup(false);
                navigate('/patient/appointments');
              }}
            >
              OK
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDetails;
