const mongoose = require('mongoose');
require('./src/models/user.model');
const appointmentService = require('./src/services/appointment.service');

async function checkPopulate() {
  await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
  const doctorUser = await mongoose.connection.db.collection('users').findOne({ role: 'doctor' });
  const appointments = await appointmentService.getDoctorAppointments(doctorUser._id.toString());
  
  if (appointments.length > 0) {
    console.log("First Appointment patientId:", appointments[0].patientId);
  } else {
    console.log("No appointments");
  }
  
  mongoose.disconnect();
}

checkPopulate().catch(console.error);
