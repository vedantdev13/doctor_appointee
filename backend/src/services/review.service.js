const Review = require('../models/review.model');
const Appointment = require('../models/appointment.model');
const AppError = require('../utils/AppError');

exports.submitReview = async (patientId, reviewData) => {
  const { appointmentId, rating, reviewText } = reviewData;

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Validate patient owns the appointment
  if (appointment.patientId.toString() !== patientId.toString()) {
    throw new AppError('You are not authorized to review this appointment', 403);
  }

  // Validate appointment is completed
  if (appointment.status !== 'Completed') {
    throw new AppError('You can only review completed appointments', 400);
  }

  // Validate unique review (also handled by DB index, but good for explicit error message)
  const existingReview = await Review.findOne({ appointmentId });
  if (existingReview) {
    throw new AppError('You have already submitted a review for this appointment', 400);
  }

  const review = await Review.create({
    patientId,
    doctorId: appointment.doctorId,
    appointmentId,
    rating,
    reviewText
  });

  return review;
};

exports.getDoctorReviews = async (doctorId) => {
  return await Review.find({ doctorId })
    .populate('patientId', 'fullName profileImage')
    .sort({ createdAt: -1 });
};

exports.getPatientReviews = async (patientId) => {
  return await Review.find({ patientId })
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'fullName profileImage' }
    })
    .sort({ createdAt: -1 });
};
