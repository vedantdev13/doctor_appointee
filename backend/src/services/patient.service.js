const Patient = require('../models/patient.model');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');

exports.createPatientProfile = async (userId, patientData) => {
  const existingProfile = await Patient.findOne({ userId });
  if (existingProfile) {
    throw new AppError('Patient profile already exists', 400);
  }

  // Extract User fields
  const { fullName, phoneNumber, profileImage, ...restPatientData } = patientData;

  // Update User model if fields provided
  if (fullName || phoneNumber || profileImage) {
    const userUpdates = {};
    if (fullName) userUpdates.fullName = fullName;
    if (phoneNumber) userUpdates.phoneNumber = phoneNumber;
    if (profileImage) userUpdates.profileImage = profileImage;
    
    await User.findByIdAndUpdate(userId, userUpdates, { runValidators: true });
  }

  const patient = await Patient.create({
    userId,
    ...restPatientData
  });

  return patient;
};

exports.updatePatientProfile = async (userId, updateData) => {
  // Extract User fields
  const { fullName, phoneNumber, profileImage, ...restPatientData } = updateData;

  // Update User model if fields provided
  if (fullName || phoneNumber || profileImage) {
    const userUpdates = {};
    if (fullName !== undefined) userUpdates.fullName = fullName;
    if (phoneNumber !== undefined) userUpdates.phoneNumber = phoneNumber;
    if (profileImage !== undefined) userUpdates.profileImage = profileImage;
    
    // Only update if there are fields
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(userId, userUpdates, { runValidators: true });
    }
  }

  // Check if patient exists, if not create one via upsert
  const patient = await Patient.findOneAndUpdate(
    { userId },
    restPatientData,
    { new: true, runValidators: true, upsert: true }
  );

  return patient;
};

exports.getPatientProfileByUserId = async (userId) => {
  let patient = await Patient.findOne({ userId }).populate('userId', 'fullName email phoneNumber profileImage');
  
  if (!patient) {
    // If not found, just return empty patient info but with user info
    const user = await User.findById(userId).select('fullName email phoneNumber profileImage');
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return { userId: user, isNew: true };
  }
  
  return patient;
};
