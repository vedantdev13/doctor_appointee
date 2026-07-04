const Doctor = require('../models/doctor.model');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');

exports.createDoctorProfile = async (userId, doctorData) => {
  const existingProfile = await Doctor.findOne({ userId });
  if (existingProfile) {
    throw new AppError('Doctor profile already exists', 400);
  }

  // Extract User fields
  const { fullName, phoneNumber, ...restDoctorData } = doctorData;

  // Update User model if fields provided
  if (fullName || phoneNumber) {
    const userUpdates = {};
    if (fullName) userUpdates.fullName = fullName;
    if (phoneNumber) userUpdates.phoneNumber = phoneNumber;
    
    await User.findByIdAndUpdate(userId, userUpdates, { runValidators: true });
  }

  const doctor = await Doctor.create({
    userId,
    ...restDoctorData
  });

  return doctor;
};

exports.updateDoctorProfile = async (userId, updateData) => {
  // Extract User fields
  const { fullName, phoneNumber, ...restDoctorData } = updateData;

  // Update User model if fields provided
  if (fullName || phoneNumber) {
    const userUpdates = {};
    if (fullName) userUpdates.fullName = fullName;
    if (phoneNumber) userUpdates.phoneNumber = phoneNumber;
    
    await User.findByIdAndUpdate(userId, userUpdates, { runValidators: true });
  }

  const doctor = await Doctor.findOneAndUpdate(
    { userId },
    restDoctorData,
    { new: true, runValidators: true }
  );

  if (!doctor) {
    throw new AppError('Doctor profile not found', 404);
  }

  return doctor;
};

exports.updateDoctorById = async (id, updateData) => {
  const doctor = await Doctor.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  );

  if (!doctor) {
    throw new AppError('Doctor profile not found', 404);
  }

  return doctor;
};

exports.getDoctorProfileByUserId = async (userId) => {
  const doctorDoc = await Doctor.findOne({ userId }).populate('userId', 'fullName email phoneNumber profileImage');
  if (!doctorDoc) {
    throw new AppError('Doctor profile not found', 404);
  }

  // Also get the average rating dynamically since we need it for the dashboard
  const stats = await require('../models/review.model').aggregate([
    { $match: { doctorId: doctorDoc._id } },
    { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } }
  ]);

  const doctor = doctorDoc.toObject();
  doctor.averageRating = stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0;
  doctor.totalReviews = stats.length > 0 ? stats[0].totalReviews : 0;

  return doctor;
};

exports.getAllDoctors = async (query) => {
  let { page = 1, limit = 10, search, specialization, city, state, sort, status } = query;
  
  page = parseInt(page, 10);
  limit = parseInt(limit, 10);
  
  // Base query ensures only accepting doctors are shown (admin approval bypassed for now)
  const dbQuery = {
    acceptingAppointments: { $ne: false } // Fix: allow legacy docs missing the field to be treated as true
  };
  
  if (status) {
    dbQuery.status = status;
  } else {
    // Hide 'Removed' by default unless explicitly asked
    dbQuery.status = { $ne: 'Removed' };
  }
  
  if (specialization) {
    dbQuery.specialization = { $regex: specialization, $options: 'i' };
  }
  if (city) {
    dbQuery.city = { $regex: city, $options: 'i' };
  }
  if (state) {
    dbQuery.state = { $regex: state, $options: 'i' };
  }
  
  // Setup aggregation pipeline
  const pipeline = [
    { $match: dbQuery },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $lookup: {
        from: 'reviews',
        localField: '_id',
        foreignField: 'doctorId',
        as: 'reviews'
      }
    },
    {
      $addFields: {
        averageRating: {
          $cond: {
            if: { $gt: [{ $size: '$reviews' }, 0] },
            then: { $round: [{ $avg: '$reviews.rating' }, 1] },
            else: 0
          }
        },
        totalReviews: { $size: '$reviews' }
      }
    },
    { $project: { reviews: 0 } }
  ];

  // If search exists, match against doctor bio, clinicName, OR user fullName
  if (search) {
    pipeline.push({
      $match: {
        $or: [
          { clinicName: { $regex: search, $options: 'i' } },
          { bio: { $regex: search, $options: 'i' } },
          { 'user.fullName': { $regex: search, $options: 'i' } }
        ]
      }
    });
  }

  // Sorting
  const sortObj = {};
  if (sort === 'experience') {
    sortObj.experienceYears = -1; // Highest experience first
  } else {
    sortObj.createdAt = -1; // Default newest first
  }
  pipeline.push({ $sort: sortObj });

  // Pagination
  const skip = (page - 1) * limit;
  
  // Count total documents matching the pipeline so far
  const countPipeline = [...pipeline, { $count: 'total' }];
  const countResult = await Doctor.aggregate(countPipeline);
  const total = countResult.length > 0 ? countResult[0].total : 0;

  // Add pagination to main pipeline
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: limit });

  // Map the results back to the expected Mongoose-like structure where user is nested inside userId
  pipeline.push({
    $addFields: {
      userId: {
        _id: '$user._id',
        fullName: '$user.fullName',
        email: '$user.email',
        profileImage: '$user.profileImage'
      }
    }
  });
  pipeline.push({ $project: { user: 0 } });

  const doctors = await Doctor.aggregate(pipeline);

  return {
    data: doctors,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalResults: total
  };
};

exports.getDoctorById = async (id) => {
  const pipeline = [
    { $match: { _id: new (require('mongoose').Types.ObjectId)(id) } },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $lookup: {
        from: 'reviews',
        localField: '_id',
        foreignField: 'doctorId',
        as: 'reviews'
      }
    },
    {
      $addFields: {
        averageRating: {
          $cond: {
            if: { $gt: [{ $size: '$reviews' }, 0] },
            then: { $round: [{ $avg: '$reviews.rating' }, 1] },
            else: 0
          }
        },
        totalReviews: { $size: '$reviews' },
        userId: {
          _id: '$user._id',
          fullName: '$user.fullName',
          email: '$user.email',
          profileImage: '$user.profileImage'
        }
      }
    },
    { $project: { user: 0, reviews: 0 } }
  ];

  const doctors = await Doctor.aggregate(pipeline);
  const doctor = doctors[0];

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }
  return doctor;
};

exports.exportAppointmentsForDoctor = async (doctorId, res) => {
  const Appointment = require('../models/appointment.model');
  const excelUtil = require('../utils/excel.util');

  // Get date 3 months ago
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  const appointments = await Appointment.find({
    doctorId: doctorId,
    createdAt: { $gte: threeMonthsAgo }
  }).populate('patientId', 'fullName email phoneNumber');

  await excelUtil.generateAppointmentsExcel(res, appointments);
};
