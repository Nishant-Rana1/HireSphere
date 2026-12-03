const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    comment: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Candidate reference is required'],
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume is required to apply'],
    },
    coverLetter: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    recruiterNotes: {
      type: String,
      default: '',
    },
    matchScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    statusHistory: [statusHistorySchema],
    offerLetter: {
      referenceId: { type: String, default: '' },
      annualSalary: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      startDate: { type: String, default: '' },
      location: { type: String, default: '' },
      jobType: { type: String, default: '' },
      specialConditions: { type: String, default: '' },
      issueDate: { type: String, default: '' },
      companyName: { type: String, default: '' },
      companyLocation: { type: String, default: '' },
      companyWebsite: { type: String, default: '' },
      jobTitle: { type: String, default: '' },
      recruiterName: { type: String, default: '' },
      recruiterEmail: { type: String, default: '' },
      html: { type: String, default: '' },
      generatedAt: { type: Date, default: null },
      sentToCandidate: { type: Boolean, default: false },
      sentAt: { type: Date, default: null },
      sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      candidateResponse: {
        type: String,
        enum: ['pending', 'accepted', 'declined'],
        default: 'pending',
      },
      respondedAt: { type: Date, default: null },
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate application for the same job by the same candidate
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, status: 1 });
applicationSchema.index({ jobId: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
