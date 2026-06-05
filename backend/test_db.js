const mongoose = require('mongoose');
const Doctor = require('./src/models/doctor.model');
const dotenv = require('dotenv');

dotenv.config();

async function testAvailabilityMongoose() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    // 1. Create a mock user ID
    const mockUserId = new mongoose.Types.ObjectId();

    console.log('Testing valid availability array...');
    const doctor = new Doctor({
      userId: mockUserId,
      specialization: 'Cardiology',
      qualifications: ['MBBS'],
      experienceYears: 5,
      consultationFee: 500,
      clinicName: 'Test Clinic',
      clinicAddress: '123 Test St',
      city: 'Test City',
      state: 'TS',
      availability: [
        {
          day: 'Monday',
          startTime: '09:00',
          endTime: '17:00',
          slotDuration: 30
        }
      ]
    });

    const savedDoctor = await doctor.save();
    console.log('Saved successfully with availability:', JSON.stringify(savedDoctor.availability, null, 2));

    // 2. Test Invalid Day
    console.log('\nTesting invalid day...');
    savedDoctor.availability.push({
      day: 'Funday',
      startTime: '09:00',
      endTime: '17:00',
      slotDuration: 30
    });
    
    try {
      await savedDoctor.save();
      console.error('FAILED: Should have thrown validation error for Funday');
    } catch (err) {
      console.log('SUCCESS: Validation caught invalid day ->', err.message);
    }

    // Clean up
    await Doctor.findByIdAndDelete(savedDoctor._id);
    console.log('\nTest complete and cleaned up.');
    process.exit(0);
  } catch (err) {
    console.error('Test Error:', err);
    process.exit(1);
  }
}

testAvailabilityMongoose();
