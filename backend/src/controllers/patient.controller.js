const patientService = require('../services/patient.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');

exports.getMyProfile = catchAsync(async (req, res, next) => {
  const patient = await patientService.getPatientProfileByUserId(req.user.id);
  res.status(200).json(new ApiResponse(200, { patient }, 'Patient profile fetched successfully'));
});

exports.createProfile = catchAsync(async (req, res, next) => {
  const patient = await patientService.createPatientProfile(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { patient }, 'Patient profile created successfully'));
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const patient = await patientService.updatePatientProfile(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, { patient }, 'Patient profile updated successfully'));
});
