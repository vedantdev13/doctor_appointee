const cron = require('node-cron');
const Appointment = require('../models/appointment.model');
const User = require('../models/user.model');

// Initialize all cron jobs
const initCronJobs = () => {
  // 1. Doctor Data Retention (Runs daily at 2:00 AM)
  cron.schedule('0 2 * * *', async () => {
    try {
      console.log('[CRON] Starting Doctor Data Retention Job...');
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

      const result = await Appointment.updateMany(
        { 
          createdAt: { $lt: threeMonthsAgo },
          isArchivedForDoctor: false
        },
        { 
          $set: { isArchivedForDoctor: true } 
        }
      );

      console.log(`[CRON] Archived ${result.modifiedCount} old appointments for doctors.`);
    } catch (error) {
      console.error('[CRON] Error in Doctor Data Retention Job:', error);
    }
  });

  // 2. Patient Data Reset (Runs daily at 3:00 AM)
  cron.schedule('0 3 * * *', async () => {
    try {
      console.log('[CRON] Starting Patient Data Reset Job...');
      const fortyEightHoursAgo = new Date();
      fortyEightHoursAgo.setHours(fortyEightHoursAgo.getHours() - 48);

      // Find patients created before 48 hours ago
      const temporaryPatients = await User.find({
        role: 'patient',
        createdAt: { $lt: fortyEightHoursAgo }
      });

      console.log(`[CRON] Found ${temporaryPatients.length} temporary patients to reset.`);

      for (const patient of temporaryPatients) {
        // Find their appointments and save snapshot
        const appointments = await Appointment.find({ patientId: patient._id });
        
        for (const appt of appointments) {
          appt.patientSnapshot = {
            patientName: patient.fullName,
            patientEmail: patient.email,
            patientPhone: patient.phoneNumber
          };
          await appt.save();
        }

        // Safe to delete patient now
        await User.findByIdAndDelete(patient._id);
        console.log(`[CRON] Deleted patient ${patient.email} and saved snapshots in ${appointments.length} appointments.`);
      }

      console.log('[CRON] Patient Data Reset Job completed.');
    } catch (error) {
      console.error('[CRON] Error in Patient Data Reset Job:', error);
    }
  });

  console.log('[CRON] Scheduled jobs initialized.');
};

module.exports = initCronJobs;
