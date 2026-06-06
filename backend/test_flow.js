const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const http = require('http');

async function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, res => {
      let d = '';
      res.on('data', chunk => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(d || '{}') }));
    });
    req.on('error', err => reject(err));
    if (data) req.write(data);
    req.end();
  });
}

async function testFullFlow() {
  await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
  const patient = await mongoose.connection.db.collection('users').findOne({ role: 'patient' });
  const doctorUser = await mongoose.connection.db.collection('users').findOne({ role: 'doctor' });
  const doctor = await mongoose.connection.db.collection('doctors').findOne({ userId: doctorUser._id });
  
  console.log("Patient:", patient.fullName);
  console.log("Doctor:", doctorUser.fullName);
  
  const patientToken = jwt.sign({ id: patient._id }, process.env.JWT_SECRET || 'this_is_a_super_secret_jwt_key_for_dev', { expiresIn: '1d' });
  const doctorToken = jwt.sign({ id: doctorUser._id }, process.env.JWT_SECRET || 'this_is_a_super_secret_jwt_key_for_dev', { expiresIn: '1d' });

  // 1. Patient Books Appointment
  const bookPayload = JSON.stringify({
    doctorId: doctor._id.toString(),
    appointmentDate: '2026-06-15',
    timeSlot: '11:00',
    notes: 'End to end test'
  });
  
  const bookRes = await makeRequest({
    hostname: 'localhost', port: 5000, path: '/api/v1/appointments/book', method: 'POST',
    headers: { 'Authorization': `Bearer ${patientToken}`, 'Content-Type': 'application/json', 'Content-Length': bookPayload.length }
  }, bookPayload);
  console.log("Booking Response:", bookRes.status, bookRes.data.message);

  // 2. Doctor Fetches Appointments
  const getApptsRes = await makeRequest({
    hostname: 'localhost', port: 5000, path: '/api/v1/appointments/doctor', method: 'GET',
    headers: { 'Authorization': `Bearer ${doctorToken}` }
  });
  console.log("Doctor Dashboard Appointments Status:", getApptsRes.status);
  console.log("Doctor Dashboard Appointments Count:", getApptsRes.data.data?.appointments?.length);
  
  mongoose.disconnect();
}

testFullFlow().catch(console.error);
