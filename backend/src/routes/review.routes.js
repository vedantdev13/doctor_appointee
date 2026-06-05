const express = require('express');
const { body } = require('express-validator');
const reviewController = require('../controllers/review.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/validate.middleware');

const router = express.Router();

// Public route to get a doctor's reviews
router.get('/doctor/:doctorId', reviewController.getDoctorReviews);

// Protected routes
router.use(protect);

router.post(
  '/',
  restrictTo('patient'),
  [
    body('appointmentId').notEmpty().withMessage('Appointment ID is required'),
    body('rating').isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('reviewText').optional().isString()
  ],
  validateRequest,
  reviewController.submitReview
);

router.get('/patient', restrictTo('patient'), reviewController.getPatientReviews);

module.exports = router;
