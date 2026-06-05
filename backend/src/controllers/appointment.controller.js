const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const appointmentService = require('../services/appointment.service');

exports.bookAppointment = catchAsync(async (req, res, next) => {
  const appointment = await appointmentService.bookAppointment(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { appointment }, 'Appointment booked successfully'));
});

exports.getPatientAppointments = catchAsync(async (req, res, next) => {
  const appointments = await appointmentService.getPatientAppointments(req.user.id);
  res.status(200).json(new ApiResponse(200, { appointments }, 'Appointments retrieved successfully'));
});

exports.getDoctorAppointments = catchAsync(async (req, res, next) => {
  const appointments = await appointmentService.getDoctorAppointments(req.user.id);
  res.status(200).json(new ApiResponse(200, { appointments }, 'Appointments retrieved successfully'));
});

exports.updateAppointmentStatus = catchAsync(async (req, res, next) => {
  const { status, cancellationReason } = req.body;
  const appointment = await appointmentService.updateAppointmentStatus(
    req.params.id,
    status,
    req.user.id,
    req.user.role,
    cancellationReason
  );
  res.status(200).json(new ApiResponse(200, { appointment }, `Appointment status updated to ${status}`));
});

exports.getBookedSlots = catchAsync(async (req, res, next) => {
  const { doctorId, date } = req.query;
  const bookedSlots = await appointmentService.getBookedSlots(doctorId, date);
  res.status(200).json(new ApiResponse(200, { bookedSlots }, 'Booked slots retrieved successfully'));
});
