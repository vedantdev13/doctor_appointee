const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const reviewService = require('../services/review.service');

exports.submitReview = catchAsync(async (req, res, next) => {
  const review = await reviewService.submitReview(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted successfully'));
});

exports.getDoctorReviews = catchAsync(async (req, res, next) => {
  const reviews = await reviewService.getDoctorReviews(req.params.doctorId);
  res.status(200).json(new ApiResponse(200, { reviews }, 'Doctor reviews retrieved successfully'));
});

exports.getPatientReviews = catchAsync(async (req, res, next) => {
  const reviews = await reviewService.getPatientReviews(req.user.id);
  res.status(200).json(new ApiResponse(200, { reviews }, 'Your reviews retrieved successfully'));
});
