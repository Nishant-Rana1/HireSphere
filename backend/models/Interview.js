const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    round: {
      type: String,
      default: 'Round 1 - Technical Interview',
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, 'Interview date is required'],
    },
    time: {
      type: String, // HH:mm (24h or 12h)
      required: [true, 'Interview time is required'],
    },
    durationMinutes: {
      type: Number,
      default: 45,
    },
    interviewType: {
      type: String,
      enum: ['Video', 'Phone', 'In-Person'],
      default: 'Video',
    },
    meetingLink: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

interviewSchema.index({ candidateId: 1, date: 1 });
interviewSchema.index({ interviewerId: 1, date: 1 });
interviewSchema.index({ applicationId: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
