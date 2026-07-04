const User = require('../models/user.model');
const Doctor = require('../models/doctor.model');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

exports.registerUser = async (userData) => {
  const { email, phoneNumber } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ $or: [{ email }, { phoneNumber }] });
  if (existingUser) {
    throw new AppError('User with this email or phone number already exists', 400);
  }

  // Create new user
  const newUser = await User.create(userData);

  // Generate Token
  const token = signToken(newUser._id);
  
  // Remove password from output
  newUser.password = undefined;

  return { user: newUser, token };
};

exports.loginUser = async (email, password) => {
  // Check if email and password exist
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // Check if user exists & password is correct
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  // Check Doctor status
  if (user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: user._id });
    if (doctor) {
      if (doctor.status === 'Pending') {
        throw new AppError('Your account is awaiting admin approval.', 403);
      }
      if (doctor.status === 'Suspended') {
        throw new AppError('Your account has been suspended by the admin.', 403);
      }
      if (doctor.status === 'Removed') {
        throw new AppError('Your account has been removed from the platform.', 403);
      }
    }
  }

  // Generate Token
  const token = signToken(user._id);
  
  // Remove password from output
  user.password = undefined;

  return { user, token };
};

exports.getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};
