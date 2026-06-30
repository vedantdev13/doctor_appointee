// Script to trace the real root cause
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const http = require('http');

// Load environment variables
dotenv.config({ path: 'backend/.env' });

const User = require('./backend/src/models/user.model');
const Doctor = require('./backend/src/models/doctor.model');

async function debugExport() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Find a real admin user
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
       console.log("No admin found in DB.");
       process.exit(1);
    }
    console.log("Found real admin:", admin.email);

    // Instead of logging in via HTTP, let's just generate a token for this admin!
    const token = admin.getJwtToken();
    console.log("Generated Admin Token.");

    // Find any doctor
    const doctor = await Doctor.findOne({});
    if (!doctor) {
       console.log("No doctors found in DB.");
       process.exit(1);
    }
    const doctorId = doctor._id;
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
         console.log("Headers:", JSON.stringify(res.headers, null, 2));
         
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
