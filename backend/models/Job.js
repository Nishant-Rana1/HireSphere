const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a job title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please add a job description'],
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requiredSkills: {
      type: [String],
      required: [true, 'Please add at least one required skill'],
      validate: {
        validator: function (val) {
          return val && val.length > 0;
        },
        message: 'A job must have at least one required skill',
      },
    },
    location: {
      type: String,
      required: [true, 'Please add job location or Remote'],
      trim: true,
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'],
      default: 'Full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid-Level', 'Senior', 'Lead/Principal', 'Executive'],
      default: 'Mid-Level',
    },
    experienceYears: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 10 },
    },
    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      period: { type: String, enum: ['year', 'month', 'hour'], default: 'year' },
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    qualifications: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      default: null,
    },
    vacancyCount: {
      type: Number,
      default: 1,
      min: [1, 'Vacancy count must be at least 1'],
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft', 'archived'],
      default: 'active',
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
    },
    applicantCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Search indexes
jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });
jobSchema.index({ status: 1, moderationStatus: 1, createdAt: -1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ jobType: 1 });

module.exports = mongoose.model('Job', jobSchema);
