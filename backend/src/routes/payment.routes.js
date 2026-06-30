const express = require('express');
const { body } = require('express-validator');
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(protect);

router.post('/create-order', restrictTo('patient'), [
  body('doctorId').notEmpty().withMessage('Doctor ID is required')
], validateRequest, paymentController.createOrder);

router.post('/verify', restrictTo('patient'), [
  body('razorpay_order_id').notEmpty().withMessage('Order ID is required'),
  body('razorpay_payment_id').notEmpty().withMessage('Payment ID is required'),
  body('razorpay_signature').notEmpty().withMessage('Signature is required'),
  body('appointmentData').isObject().withMessage('Appointment data is required'),
  body('appointmentData.doctorId').notEmpty().withMessage('Doctor ID is required'),
  body('appointmentData.appointmentDate').notEmpty().withMessage('Appointment date is required'),
  body('appointmentData.timeSlot').notEmpty().withMessage('Time slot is required')
], validateRequest, paymentController.verifyPayment);

module.exports = router;
