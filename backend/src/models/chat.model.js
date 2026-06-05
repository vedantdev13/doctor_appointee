const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'model'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to quickly fetch a patient's chat history in chronological order
chatSchema.index({ patientId: 1, createdAt: 1 });

module.exports = mongoose.model('Chat', chatSchema);
