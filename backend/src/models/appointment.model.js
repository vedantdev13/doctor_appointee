const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    appointmentDate: {
      type: String, // format 'YYYY-MM-DD'
      required: [true, 'Please provide an appointment date'],
    },
    timeSlot: {
      type: String, // format '09:00 - 09:30' or '09:00'
      required: [true, 'Please provide a time slot'],
    },
    consultationFee: {
      type: Number,
      required: [true, 'Please provide consultation fee'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    notes: {
      type: String,
      default: '',
    },
    cancellationReason: {
      type: String,
      default: '',
    }
  },
  {
    timestamps: true,
  }
);

// Database-level double booking protection
// Only one appointment can exist for a specific doctor, date, and timeslot that is not cancelled.
appointmentSchema.index(
  { doctorId: 1, appointmentDate: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $ne: 'Cancelled' } },
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
