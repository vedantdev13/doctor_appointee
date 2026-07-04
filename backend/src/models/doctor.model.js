const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    specialization: {
      type: String,
      required: [true, 'Please provide a specialization']
    },
    qualifications: {
      type: [String],
      required: [true, 'Please provide qualifications']
    },
    experienceYears: {
      type: Number,
      required: [true, 'Please provide years of experience']
    },
    consultationFee: {
      type: Number,
      required: [true, 'Please provide a consultation fee']
    },
    clinicName: {
      type: String,
      required: [true, 'Please provide clinic name']
    },
    clinicAddress: {
      type: String,
      required: [true, 'Please provide clinic address']
    },
    clinicGoogleMapsLink: {
      type: String,
      default: ''
    },
    city: {
      type: String,
      required: [true, 'Please provide city']
    },
    state: {
      type: String,
      required: [true, 'Please provide state']
    },
    bio: {
      type: String,
      default: ''
    },
    medicalLicenseNumber: {
      type: String,
      default: ''
    },
    profilePhoto: {
      type: String,
      default: ''
    },
    certificates: [{
      name: String,
      data: String
    }],
    availabilityStatus: {
      type: String,
      enum: ['available', 'unavailable'],
      default: 'available'
    },
    availability: [{
      day: { 
        type: String, 
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true
      },
      startTime: { type: String, required: true }, // e.g., '09:00'
      endTime: { type: String, required: true },   // e.g., '17:00'
      slotDuration: { type: Number, enum: [15, 30, 60], default: 30 },
      isAvailable: { type: Boolean, default: true }
    }],
    status: {
      type: String,
      enum: ['Pending', 'Active', 'Suspended', 'Removed'],
      default: 'Pending'
    },
    isApprovedByAdmin: {
      type: Boolean,
      default: true
    },
    isSuspended: {
      type: Boolean,
      default: false
    },
    subscriptionStatus: {
      type: String,
      enum: ['Active', 'Expired', 'Waived', 'Suspended'],
      default: 'Waived'
    },
    subscriptionPlan: {
      type: String,
      default: 'Free Trial'
    },
    subscriptionStartDate: {
      type: Date
    },
    subscriptionExpiryDate: {
      type: Date
    },
    autoPayEnabled: {
      type: Boolean,
      default: false
    },
    acceptingAppointments: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Add index for optimized search queries
doctorSchema.index({
  isApprovedByAdmin: 1,
  city: 1,
  specialization: 1
});

module.exports = mongoose.model('Doctor', doctorSchema);
