const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const doctorService = require('../services/doctor.service');
const User = require('../models/user.model');
const Doctor = require('../models/doctor.model');
const Appointment = require('../models/appointment.model');
exports.getAllDoctors = catchAsync(async (req, res, next) => {
  // Admin can see all doctors. They can pass isApprovedByAdmin in query to filter.
  const result = await doctorService.getAllDoctors(req.query);
  res.status(200).json(new ApiResponse(200, result, 'All doctors retrieved successfully'));
});

exports.approveDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isApprovedByAdmin: true, status: 'Active', isSuspended: false });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor approved successfully'));
});

exports.rejectDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isApprovedByAdmin: false, status: 'Pending' });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor rejected/unapproved successfully'));
});

// Doctor Management
exports.suspendDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isSuspended: true, status: 'Suspended' });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor suspended successfully'));
});

exports.reactivateDoctor = catchAsync(async (req, res, next) => {
  const doctor = await doctorService.updateDoctorById(req.params.id, { isSuspended: false, status: 'Active' });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor reactivated successfully'));
});

exports.removeDoctor = catchAsync(async (req, res, next) => {
  const doc = await Doctor.findById(req.params.id);
  if (!doc) return next(new AppError('Doctor not found', 404));
  if (doc.status !== 'Suspended' && doc.isSuspended !== true) {
    return next(new AppError('Only suspended doctors can be removed', 400));
  }
  const doctor = await doctorService.updateDoctorById(req.params.id, { status: 'Removed' });
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor removed successfully'));
});



// Admin Master Access to Doctor Profiles
exports.updateDoctorProfile = catchAsync(async (req, res, next) => {
  const doctorId = req.params.id;
  const doctorDoc = await Doctor.findById(doctorId);
  if (!doctorDoc) {
    return next(new AppError('Doctor not found', 404));
  }
  
  // Use existing doctor service securely with the target doctor's userId
  const doctor = await doctorService.updateDoctorProfile(doctorDoc.userId, req.body);
  res.status(200).json(new ApiResponse(200, { doctor }, 'Doctor profile updated successfully by Admin'));
});

exports.exportDoctorAppointments = catchAsync(async (req, res, next) => {
  const doctorId = req.params.id;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(new AppError('Doctor not found', 404));
  }

  await doctorService.exportAppointmentsForDoctor(doctor._id, res);
});


// Patient Management
exports.getAllPatients = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const search = req.query.search || '';

  const query = { role: 'patient' };
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phoneNumber: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;
  const total = await User.countDocuments(query);
  const patients = await User.find(query)
    .select('-password -resetPasswordToken -resetPasswordExpire')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json(new ApiResponse(200, {
    data: patients,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalResults: total
  }, 'Patients retrieved successfully'));
});

exports.suspendUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isSuspended: true }, { new: true });
  res.status(200).json(new ApiResponse(200, { user }, 'User suspended successfully'));
});

exports.reactivateUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isSuspended: false }, { new: true });
  res.status(200).json(new ApiResponse(200, { user }, 'User reactivated successfully'));
});

// Appointment Management
exports.getAllAppointments = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  
  const query = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.paymentStatus) query.paymentStatus = req.query.paymentStatus;
  
  // Basic date filtering
  if (req.query.date) {
    query.appointmentDate = req.query.date;
  }

  const skip = (page - 1) * limit;
  const total = await Appointment.countDocuments(query);
  const appointments = await Appointment.find(query)
    .populate('patientId', 'fullName email phoneNumber profileImage')
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'fullName email profileImage' }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json(new ApiResponse(200, {
    data: appointments,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalResults: total
  }, 'Appointments retrieved successfully'));
});

exports.getDashboardStats = catchAsync(async (req, res, next) => {
  // Total Counts
  const totalDoctors = await Doctor.countDocuments();
  const totalPatients = await User.countDocuments({ role: 'patient' });
  const totalAppointments = await Appointment.countDocuments();

  // Revenue aggregations
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const thisWeek = new Date();
  thisWeek.setDate(today.getDate() - today.getDay());
  thisWeek.setHours(0, 0, 0, 0);

  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Revenue pipeline base
  const revenuePipeline = [
    { $match: { paymentStatus: 'Completed' } },
    { $group: { _id: null, totalRevenue: { $sum: '$bookingAmount' } } }
  ];

  const totalRevenueResult = await Appointment.aggregate(revenuePipeline);
  const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].totalRevenue : 0;

  const todayRevenueResult = await Appointment.aggregate([
    { $match: { paymentStatus: 'Completed', createdAt: { $gte: today } } },
    { $group: { _id: null, totalRevenue: { $sum: '$bookingAmount' } } }
  ]);
  const todayRevenue = todayRevenueResult.length > 0 ? todayRevenueResult[0].totalRevenue : 0;

  const weeklyRevenueResult = await Appointment.aggregate([
    { $match: { paymentStatus: 'Completed', createdAt: { $gte: thisWeek } } },
    { $group: { _id: null, totalRevenue: { $sum: '$bookingAmount' } } }
  ]);
  const weeklyRevenue = weeklyRevenueResult.length > 0 ? weeklyRevenueResult[0].totalRevenue : 0;

  const monthlyRevenueResult = await Appointment.aggregate([
    { $match: { paymentStatus: 'Completed', createdAt: { $gte: thisMonth } } },
    { $group: { _id: null, totalRevenue: { $sum: '$bookingAmount' } } }
  ]);
  const monthlyRevenue = monthlyRevenueResult.length > 0 ? monthlyRevenueResult[0].totalRevenue : 0;

  res.status(200).json(new ApiResponse(200, {
    totalDoctors,
    totalPatients,
    totalAppointments,
    totalRevenue,
    todayRevenue,
    weeklyRevenue,
    monthlyRevenue
  }, 'Dashboard statistics retrieved successfully'));
});
