const mongoose = require('mongoose');
require('./src/models/user.model');
const appointmentService = require('./src/services/appointment.service');

async function testBooking() {
  await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
  
  const doctor = await mongoose.connection.db.collection('doctors').findOne({});
  const patient = await mongoose.connection.db.collection('users').findOne({ role: 'patient' });
  
  console.log("Doctor:", doctor._id);
  console.log("Patient:", patient._id);
  
  try {
    const appointmentData = {
      doctorId: doctor._id.toString(),
      appointmentDate: '2026-06-12',
      timeSlot: '15:00',
      notes: 'Test booking'
    };
    
    // 1. Book appointment directly using Service
    const appointment = await appointmentService.bookAppointment(patient._id.toString(), appointmentData);
    console.log("Appointment Booked:", appointment._id);
    
    // 2. Fetch Doctor Appointments
    const doctorAppointments = await appointmentService.getDoctorAppointments(doctor.userId.toString());
    console.log("Doctor Appointments Count:", doctorAppointments.length);
    
    // 3. Fetch Patient Appointments
    const patientAppointments = await appointmentService.getPatientAppointments(patient._id.toString());
    console.log("Patient Appointments Count:", patientAppointments.length);
  } catch (err) {
    console.log("Error:", err);
  }
  
  mongoose.disconnect();
}

testBooking();
