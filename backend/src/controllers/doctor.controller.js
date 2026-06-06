const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const doctorService = require('../services/doctor.service');

exports.createProfile = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.createDoctorProfile(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { doctor }, 'Doctor profile created successfully'));
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorProfile(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor profile updated successfully'));
});

exports.getMyProfile = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.getDoctorProfileByUserId(req.user.id);
  res.status(200).json(new ApiResponse(200, { doctor }, 'Profile retrieved successfully'));
});

exports.getAllDoctors = catchAsync(async (req, res, next) => {
  // Public facing - temporarily bypassing isApprovedByAdmin filter
  const query = { ...req.query }; // Removed isApprovedByAdmin: true for immediate discovery
  console.log("CONTROLLER QUERY:", query);
  const result = await doctorService.getAllDoctors(query);
  
  res.status(200).json(new ApiResponse(200, result, 'Doctors retrieved successfully'));
});

exports.getDoctorById = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.getDoctorById(req.params.id);
  
  // Temporarily bypassing admin approval check for existing test accounts
  // if (!doctor.isApprovedByAdmin) {
  //   return next(new AppError('Doctor not found or not approved yet', 404));
  // }

  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor retrieved successfully'));
});
