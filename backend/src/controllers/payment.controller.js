const Razorpay = require('razorpay');
const crypto = require('crypto');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const Doctor = require('../models/doctor.model');
const appointmentService = require('../services/appointment.service');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = catchAsync(async (req, res, next) => {
  const { doctorId } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(new AppError('Doctor not found', 404));
  }

  // Configurable constant for payment logic
  const BOOKING_AMOUNT_PERCENT = parseInt(process.env.BOOKING_AMOUNT_PERCENT) || 30;

  const consultationFee = doctor.consultationFee;
  // Calculate percentage and round to avoid decimals
  const bookingAmount = Math.round(consultationFee * (BOOKING_AMOUNT_PERCENT / 100));
  const remainingAmount = consultationFee - bookingAmount;

  // Razorpay amount is in paise (smallest currency unit), so multiply by 100
  const options = {
    amount: bookingAmount * 100,
    currency: 'INR',
    receipt: `receipt_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);

  res.status(200).json(new ApiResponse(200, {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    consultationFee,
    bookingAmount,
    remainingAmount
  }, 'Razorpay order created successfully'));
});

exports.verifyPayment = catchAsync(async (req, res, next) => {
  const { 
    razorpay_order_id, 
    razorpay_payment_id, 
    razorpay_signature, 
    appointmentData 
  } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  const isAuthentic = expectedSignature === razorpay_signature;

  if (!isAuthentic) {
    return next(new AppError('Payment signature verification failed', 400));
  }

  // Signature is valid, proceed to save the appointment
  const appointment = await appointmentService.createPaidAppointment(req.user.id, {
    ...appointmentData,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id
  });

  res.status(201).json(new ApiResponse(201, { appointment }, 'Payment verified and appointment booked successfully'));
});
