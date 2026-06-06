const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

async function getDoctorToken() {
  await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
  const doctor = await mongoose.connection.db.collection('users').findOne({ role: 'doctor' });
  
  const token = jwt.sign({ id: doctor._id }, 'this_is_a_super_secret_jwt_key_for_dev', {
    expiresIn: process.env.JWT_EXPIRES_IN || '90d',
  });
  
  console.log("Token:", token);
  
  // Make the API request
  const http = require('http');
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/appointments/doctor',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log("Response:", data));
  });
  
  req.on('error', err => console.log("Error:", err.message));
  req.end();
  
  mongoose.disconnect();
}

getDoctorToken();
