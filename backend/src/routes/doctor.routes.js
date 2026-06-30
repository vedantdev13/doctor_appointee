const express = require('express');
const { body } = require('express-validator');
const doctorController = require('../controllers/doctor.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/validate.middleware');

const router = express.Router();

// Public routes (Patient access)
/**
 * @route   GET /api/v1/doctors
 * @desc    Get all approved doctors (with pagination and filtering)
 * @access  Public
 */
router.get('/', doctorController.getAllDoctors);

/**
 * @route   GET /api/v1/doctors/:id
 * @desc    Get a single approved doctor by ID
 * @access  Public
 */
router.get('/:id', doctorController.getDoctorById);

// Protected routes (Doctor only)
router.use(protect);
router.use(restrictTo('doctor'));

/**
 * @route   POST /api/v1/doctors/profile
 * @desc    Create a doctor profile for the logged in user
 * @access  Private (Doctor only)
 */
router.post(
  '/profile',
  [
    body('specialization').notEmpty().withMessage('Specialization is required'),
    body('qualifications').isArray().withMessage('Qualifications must be an array'),
    body('experienceYears').isNumeric().withMessage('Experience years must be a number'),
    body('consultationFee').isNumeric().withMessage('Consultation fee must be a number'),
    body('clinicName').notEmpty().withMessage('Clinic name is required'),
    body('clinicAddress').notEmpty().withMessage('Clinic address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required')
  ],
  validateRequest,
  doctorController.createProfile
);

/**
 * @route   PUT /api/v1/doctors/profile
 * @desc    Update the logged in doctor's profile
 * @access  Private (Doctor only)
 */
router.put('/profile', doctorController.updateProfile);

/**
 * @route   GET /api/v1/doctors/me/profile
 * @desc    Get the logged in doctor's own profile
 * @access  Private (Doctor only)
 */
router.get('/me/profile', doctorController.getMyProfile); // We use a specific path to avoid conflict with /:id

/**
 * @route   GET /api/v1/doctors/export/appointments
 * @desc    Export last 3 months of appointments to Excel
 * @access  Private (Doctor only)
 */
router.get('/export/appointments', doctorController.exportAppointments);

/**
 * @route   PATCH /api/v1/doctors/autopay
 * @desc    Toggle AutoPay preference
 * @access  Private (Doctor only)
 */
router.patch('/autopay', doctorController.toggleAutoPay);

module.exports = router;
