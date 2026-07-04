const express = require('express');
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

const router = express.Router();

// All admin routes are protected and restricted to 'admin' role
router.use(protect);
router.use(restrictTo('admin'));

/**
 * @route   GET /api/v1/admin/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin only)
 */
router.get('/dashboard', adminController.getDashboardStats);

/**
 * @route   GET /api/v1/admin/doctors
 * @desc    Get all doctors (approved and pending)
 * @access  Private (Admin only)
 */
router.get('/doctors', adminController.getAllDoctors);

/**
 * @route   PATCH /api/v1/admin/doctors/:id/approve
 * @desc    Approve a doctor's profile
 * @access  Private (Admin only)
 */
router.patch('/doctors/:id/approve', adminController.approveDoctor);

/**
 * @route   PATCH /api/v1/admin/doctors/:id/reject
 * @desc    Reject/Unapprove a doctor's profile
 * @access  Private (Admin only)
 */
router.patch('/doctors/:id/reject', adminController.rejectDoctor);

/**
 * @route   PATCH /api/v1/admin/doctors/:id/suspend
 * @desc    Suspend a doctor
 * @access  Private (Admin only)
 */
router.patch('/doctors/:id/suspend', adminController.suspendDoctor);

/**
 * @route   PATCH /api/v1/admin/doctors/:id/reactivate
 * @desc    Reactivate a suspended doctor
 * @access  Private (Admin only)
 */
router.patch('/doctors/:id/reactivate', adminController.reactivateDoctor);

/**
 * @route   PATCH /api/v1/admin/doctors/:id/remove
 * @desc    Remove a suspended doctor
 * @access  Private (Admin only)
 */
router.patch('/doctors/:id/remove', adminController.removeDoctor);

/**
 * @route   PUT /api/v1/admin/doctors/:id/profile
 * @desc    Admin update a doctor's profile
 * @access  Private (Admin only)
 */
router.put('/doctors/:id/profile', adminController.updateDoctorProfile);

/**
 * @route   GET /api/v1/admin/doctors/:id/export/appointments
 * @desc    Admin export a doctor's appointments
 * @access  Private (Admin only)
 */
router.get('/doctors/:id/export/appointments', adminController.exportDoctorAppointments);

/**
 * @route   GET /api/v1/admin/patients
 * @desc    Get all patients
 * @access  Private (Admin only)
 */
router.get('/patients', adminController.getAllPatients);

/**
 * @route   PATCH /api/v1/admin/users/:id/suspend
 * @desc    Suspend a user (patient)
 * @access  Private (Admin only)
 */
router.patch('/users/:id/suspend', adminController.suspendUser);

/**
 * @route   PATCH /api/v1/admin/users/:id/reactivate
 * @desc    Reactivate a user (patient)
 * @access  Private (Admin only)
 */
router.patch('/users/:id/reactivate', adminController.reactivateUser);

/**
 * @route   GET /api/v1/admin/appointments
 * @desc    Get all appointments
 * @access  Private (Admin only)
 */
router.get('/appointments', adminController.getAllAppointments);

module.exports = router;
