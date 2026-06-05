const Appointment = require('../models/appointment.model');
const Doctor = require('../models/doctor.model');
const AppError = require('../utils/AppError');

exports.bookAppointment = async (patientId, appointmentData) => {
  const { doctorId, appointmentDate, timeSlot, notes } = appointmentData;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  if (!doctor.acceptingAppointments) {
    throw new AppError('Doctor is not accepting appointments at this time', 400);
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

  return await Appointment.find({ doctorId: doctor._id })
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
