const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const doctorService = require('../services/doctor.service');

exports.getAllDoctors = catchAsync(async (req, res, next) => {
  // Admin can see all doctors. They can pass isApprovedByAdmin in query to filter.
  const result = await doctorService.getAllDoctors(req.query);
  res.status(200).json(new ApiResponse(200, result, 'All doctors retrieved successfully'));
});

exports.approveDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isApprovedByAdmin: true });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor approved successfully'));
});

exports.rejectDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isApprovedByAdmin: false });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor rejected/unapproved successfully'));
});
