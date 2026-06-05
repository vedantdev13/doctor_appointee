const express = require('express');
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

const router = express.Router();

// All admin routes are protected and restricted to 'admin' role
router.use(protect);
router.use(restrictTo('admin'));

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

module.exports = router;
