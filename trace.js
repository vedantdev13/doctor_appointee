// A script to trace the exact execution flow using mongoose and the real db.
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: 'backend/.env' });

const Doctor = require('./backend/src/models/doctor.model');
const Appointment = require('./backend/src/models/appointment.model');
const excelUtil = require('./backend/src/utils/excel.util');

async function runTrace() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    // Step 1: Find any doctor
    const doctor = await Doctor.findOne({});
    if (!doctor) {
      console.log("No doctors found.");
      process.exit(1);
    }
    const doctorId = doctor._id;
    console.log(`✅ Admin selected doctor: ${doctorId}`);

    // Step 2: Fetch appointments using Admin logic
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const appointments = await Appointment.find({
      doctorId: doctorId,
      createdAt: { $gte: threeMonthsAgo }
    }).populate('patientId', 'fullName email phoneNumber');
    
    console.log(`✅ Fetched appointments, count: ${appointments.length}`);

    // Step 3: Run Excel JS generator
    // Mocking response object
    const res = {
      setHeader: (name, value) => { console.log(`✅ setHeader called: ${name} = ${value}`); },
      end: () => { console.log("✅ res.end() called, stream finished."); }
    };
    
    // Add write mock to res
    res.write = (chunk) => { console.log("Writing chunk..."); };
    res.on = () => {};
    res.once = () => {};
    res.emit = () => {};
    
    // ExcelJS requires a real stream. Let's create a pass-through stream.
    const { PassThrough } = require('stream');
    const mockRes = new PassThrough();
    mockRes.setHeader = (name, value) => { console.log(`✅ setHeader called: ${name} = ${value}`); };
    
    console.log("✅ Calling excelUtil.generateAppointmentsExcel...");
    await excelUtil.generateAppointmentsExcel(mockRes, appointments);

    console.log("✅ Trace completed successfully. No backend crash.");
    process.exit(0);

  } catch (error) {
    console.error("❌ CRASH! Stack trace:");
    console.error(error);
    process.exit(1);
  }
}

runTrace();
