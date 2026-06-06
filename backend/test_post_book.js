const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function book() {
  await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
  const patient = await mongoose.connection.db.collection('users').findOne({ role: 'patient' });
  const doctor = await mongoose.connection.db.collection('doctors').findOne({});
  
  const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET || 'this_is_a_super_secret_jwt_key_for_dev', {
    expiresIn: '90d',
  });
  
  const http = require('http');
  const data = JSON.stringify({
    doctorId: doctor._id.toString(),
    appointmentDate: '2026-06-13',
    timeSlot: '10:00',
    notes: 'Test HTTP booking'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/appointments/book',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };
  
  const req = http.request(options, res => {
    let d = '';
    res.on('data', chunk => d += chunk);
    res.on('end', () => console.log("Response:", res.statusCode, d));
  });
  
  req.on('error', err => console.log("Error:", err.message));
  req.write(data);
  req.end();
}

book();
