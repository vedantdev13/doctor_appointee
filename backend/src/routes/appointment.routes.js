const express = require('express');
const { body, query } = require('express-validator');
const appointmentController = require('../controllers/appointment.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/validate.middleware');

const router = express.Router();

// Publicly accessible but needs logged-in user (patient or doctor)
router.use(protect);

// Shared route (but realistically used by Patient booking flow to check slots)
router.get('/booked-slots', [
  query('doctorId').notEmpty().withMessage('Doctor ID is required'),
  query('date').notEmpty().withMessage('Date is required')
], validateRequest, appointmentController.getBookedSlots);

// Patient specific routes
router.post('/book', restrictTo('patient'), [
  body('doctorId').notEmpty().withMessage('Doctor ID is required'),
  body('appointmentDate').notEmpty().withMessage('Appointment date is required'),
  body('timeSlot').notEmpty().withMessage('Time slot is required')
], validateRequest, appointmentController.bookAppointment);

router.get('/patient', restrictTo('patient'), appointmentController.getPatientAppointments);

// Doctor specific routes
router.get('/doctor', restrictTo('doctor'), appointmentController.getDoctorAppointments);

// Shared update route (Doctor can accept/reject/complete, Patient can cancel)
router.put('/:id/status', [
  body('status').isIn(['Pending', 'Confirmed', 'Cancelled', 'Completed']).withMessage('Invalid status')
], validateRequest, appointmentController.updateAppointmentStatus);

module.exports = router;
