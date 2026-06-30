require('dotenv').config();
const mongoose = require('mongoose');
const appointmentService = require('./src/services/appointment.service');
const User = require('./src/models/user.model');
const Doctor = require('./src/models/doctor.model');

async function runTest() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find a patient
    const patient = await User.findOne({ role: 'patient' });
    if (!patient) throw new Error('No patient found in DB');

    // Find a doctor
    const doctor = await Doctor.findOne();
    if (!doctor) throw new Error('No doctor found in DB');

    console.log(`Using Patient: ${patient.email}`);
    
    // Find doctor user for email
    const doctorUser = await User.findById(doctor.userId);
    console.log(`Using Doctor: ${doctorUser.email}`);

    // Create a dummy appointment in the future to avoid conflicts
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const appointmentData = {
      doctorId: doctor._id,
      appointmentDate: nextWeek.toISOString(),
      timeSlot: '10:00',
      notes: 'This is a test appointment for email verification.'
    };

    console.log('Booking appointment...');
    const appointment = await appointmentService.bookAppointment(patient._id, appointmentData);
    
    console.log('Appointment booked successfully!');
    console.log('Waiting a few seconds for background email task to complete...');
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    console.log('Done!');
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    mongoose.connection.close();
  }
}

runTest();
