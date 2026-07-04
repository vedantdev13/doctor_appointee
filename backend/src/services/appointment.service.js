const Appointment = require('../models/appointment.model');
const Doctor = require('../models/doctor.model');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');
const emailService = require('./email.service');

exports.bookAppointment = async (patientId, appointmentData) => {
  const { doctorId, appointmentDate, timeSlot, notes } = appointmentData;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  if (!doctor.acceptingAppointments) {
    throw new AppError('Doctor is not accepting appointments at this time', 400);
  }

  if (doctor.status && doctor.status !== 'Active') {
    throw new AppError('This doctor is currently not available for booking', 400);
  }

  // Double booking check at service level (though db handles it too)
  const existingBooking = await Appointment.findOne({
    doctorId,
    appointmentDate,
    timeSlot,
    status: { $ne: 'Cancelled' }
  });

  if (existingBooking) {
    throw new AppError('This time slot is already booked. Please select another slot.', 400);
  }

  const appointment = await Appointment.create({
    patientId,
    doctorId,
    appointmentDate,
    timeSlot,
    consultationFee: doctor.consultationFee,
    notes,
    status: 'Pending'
  });

  // Background task to send emails without blocking the response
  Promise.resolve().then(async () => {
    try {
      const patient = await User.findById(patientId);
      const doctorUser = await User.findById(doctor.userId);
      
      if (patient && doctorUser) {
        await emailService.sendAppointmentConfirmation(patient, doctor, doctorUser, appointment);
        await emailService.sendAppointmentNotificationToDoctor(patient, doctorUser, appointment);
      }
    } catch (error) {
      console.error('[Appointment Service] Error in email notification background task:', error);
    }
  });

  return appointment;
};

exports.createPaidAppointment = async (patientId, appointmentData) => {
  const { doctorId, appointmentDate, timeSlot, notes, razorpayOrderId, razorpayPaymentId } = appointmentData;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  if (!doctor.acceptingAppointments) {
    throw new AppError('Doctor is not accepting appointments at this time', 400);
  }

  if (doctor.status && doctor.status !== 'Active') {
    throw new AppError('This doctor is currently not available for booking', 400);
  }

  // Idempotency check: if this razorpayOrderId already has an appointment, return it
  const existingOrderAppointment = await Appointment.findOne({ razorpayOrderId });
  if (existingOrderAppointment) {
    return existingOrderAppointment;
  }

  // Double booking check at service level
  const existingBooking = await Appointment.findOne({
    doctorId,
    appointmentDate,
    timeSlot,
    status: { $ne: 'Cancelled' }
  });

  if (existingBooking) {
    throw new AppError('This time slot is already booked. Please select another slot.', 400);
  }

  // Configurable constants for payment logic (can be moved to environment variables)
  const PLATFORM_COMMISSION_PERCENT = parseInt(process.env.PLATFORM_COMMISSION_PERCENT) || 6;
  const BOOKING_AMOUNT_PERCENT = parseInt(process.env.BOOKING_AMOUNT_PERCENT) || 30;

  const consultationFee = doctor.consultationFee;
  const bookingAmount = Math.round(consultationFee * (BOOKING_AMOUNT_PERCENT / 100));
  const remainingAmount = consultationFee - bookingAmount;
  const platformCommission = Math.round(consultationFee * (PLATFORM_COMMISSION_PERCENT / 100));
  const doctorShare = bookingAmount - platformCommission;

  const appointment = await Appointment.create({
    patientId,
    doctorId,
    appointmentDate,
    timeSlot,
    consultationFee,
    bookingAmount,
    remainingAmount,
    platformCommission,
    doctorShare,
    notes,
    status: 'Pending',
    paymentStatus: 'Completed',
    razorpayOrderId,
    razorpayPaymentId,
    paymentDate: new Date(),
    paymentVerified: true
  });

  // Background task to send emails without blocking the response
  Promise.resolve().then(async () => {
    try {
      const patient = await User.findById(patientId);
      const doctorUser = await User.findById(doctor.userId);
      
      if (patient && doctorUser) {
        await emailService.sendAppointmentConfirmation(patient, doctor, doctorUser, appointment);
        await emailService.sendAppointmentNotificationToDoctor(patient, doctorUser, appointment);
      }
    } catch (error) {
      console.error('[Appointment Service] Error in email notification background task:', error);
    }
  });

  return appointment;
};

exports.getPatientAppointments = async (patientId) => {
  return await Appointment.find({ patientId })
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'fullName email profileImage' }
    })
    .sort({ appointmentDate: -1, timeSlot: -1 });
};

exports.getDoctorAppointments = async (userId) => {
  // First find the doctor profile for this user
  const doctor = await Doctor.findOne({ userId });
  if (!doctor) {
    throw new AppError('Doctor profile not found', 404);
  }

  return await Appointment.find({ 
    doctorId: doctor._id,
    isArchivedForDoctor: false 
  })
    .populate('patientId', 'fullName email profileImage phoneNumber')
    .sort({ appointmentDate: -1, timeSlot: -1 });
};

exports.updateAppointmentStatus = async (appointmentId, status, userId, userRole, cancellationReason = '') => {
  const appointment = await Appointment.findById(appointmentId).populate('doctorId');
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Authorization check
  if (userRole === 'patient' && appointment.patientId.toString() !== userId.toString()) {
    throw new AppError('Not authorized to update this appointment', 403);
  }

  if (userRole === 'doctor' && appointment.doctorId.userId.toString() !== userId.toString()) {
    throw new AppError('Not authorized to update this appointment', 403);
  }

  appointment.status = status;
  if (status === 'Cancelled' && cancellationReason) {
    appointment.cancellationReason = cancellationReason;
  }

  await appointment.save();
  return appointment;
};

exports.getBookedSlots = async (doctorId, date) => {
  const appointments = await Appointment.find({
    doctorId,
    appointmentDate: date,
    status: { $ne: 'Cancelled' }
  }).select('timeSlot');

  return appointments.map(app => app.timeSlot);
};
