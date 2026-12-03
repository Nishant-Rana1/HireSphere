const mongoose = require('mongoose');

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    totalExperienceYears: {
      type: Number,
      default: 0,
    },
    skills: {
      type: [String],
      default: [],
    },
    education: [
      {
        degree: { type: String, default: '' },
        institution: { type: String, default: '' },
        fieldOfStudy: { type: String, default: '' },
        location: { type: String, default: '' },
        startYear: { type: Number },
        endYear: { type: Number },
        grade: { type: String, default: '' },
      },
    ],
    experience: [
      {
        title: { type: String, default: '' },
        company: { type: String, default: '' },
        location: { type: String, default: '' },
        employmentType: { type: String, default: '' },
        startDate: { type: Date },
        endDate: { type: Date },
        current: { type: Boolean, default: false },
        description: { type: String, default: '' },
      },
    ],
    certifications: [
      {
        name: { type: String, default: '' },
        issuingOrg: { type: String, default: '' },
        issueDate: { type: Date },
        expirationDate: { type: Date },
        credentialId: { type: String, default: '' },
        credentialUrl: { type: String, default: '' },
      },
    ],
    projects: [
      {
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        link: { type: String, default: '' },
        technologies: { type: [String], default: [] },
      },
    ],
    achievements: {
      type: [String],
      default: [],
    },
    awards: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    resumeUploadedAt: {
      type: Date,
      default: null,
    },
    profileLinks: {
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    completionPercentage: {
      type: Number,
      default: 20,
    },
  },
  { timestamps: true }
);

// Method to compute profile completion percentage
candidateProfileSchema.methods.calculateCompletion = function () {
  let score = 0;
  // Basic info (up to 25%)
  if (this.headline && this.headline.trim()) score += 10;
  if (this.bio && this.bio.trim()) score += 5;
  if (this.phone && this.phone.trim()) score += 5;
  if (this.location && this.location.trim()) score += 5;

  // Skills (20%)
  if (this.skills && this.skills.length >= 3) score += 20;
  else if (this.skills && this.skills.length > 0) score += 10;

  // Education (15%)
  if (this.education && this.education.length > 0) score += 15;

  // Experience (15%)
  if (this.experience && this.experience.length > 0) score += 15;

  // Resume (15%)
  if (this.resumeUrl) score += 15;

  // Links (10%)
  if (this.profileLinks && (this.profileLinks.linkedin || this.profileLinks.github || this.profileLinks.portfolio)) {
    score += 10;
  }

  this.completionPercentage = Math.min(score, 100);
  return this.completionPercentage;
};

candidateProfileSchema.pre('save', function (next) {
  this.calculateCompletion();
  next();
});

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);
