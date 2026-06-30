// Script to trace the real root cause
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const http = require('http');

// Hardcoded for testing since we read it from .env
const MONGO_URI = 'mongodb://localhost:27017/healthcare_booking';
const JWT_SECRET = 'this_is_a_super_secret_jwt_key_for_dev';

const User = require('./src/models/user.model');
const Doctor = require('./src/models/doctor.model');

async function debugExport() {
  try {
    console.log("Connecting to MongoDB...", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    
    // Find a real admin user
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
       console.log("No admin found in DB.");
       process.exit(1);
    }
    console.log("Found real admin:", admin.email);

    // Generate a token for this admin!
    const token = jwt.sign({ id: admin._id, role: admin.role }, JWT_SECRET, { expiresIn: '1h' });
    console.log("Generated Admin Token.");

    // Find any doctor
    const doctor = await Doctor.findOne({});
    if (!doctor) {
       console.log("No doctors found in DB.");
       process.exit(1);
    }
    const doctorId = doctor._id.toString();
    console.log("Found real doctor ID:", doctorId);
    
    // Make HTTP request to the local server
    console.log(`Making request to: http://localhost:5000/api/v1/admin/doctors/${doctorId}/export/appointments`);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api/v1/admin/doctors/${doctorId}/export/appointments`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
         console.log("--- RESPONSE ---");
         console.log("Status Code:", res.statusCode);
         
         if (res.statusCode !== 200) {
           console.log("Response Body (Error):", data);
         } else {
           console.log("Response Body Length (Success):", data.length);
         }
         process.exit(0);
      });
    });
    
    req.on('error', (error) => {
       console.error("HTTP Request Error:", error);
       process.exit(1);
    });
    
    req.end();

  } catch (err) {
    console.error("Script Crash:", err);
    process.exit(1);
  }
}

debugExport();
