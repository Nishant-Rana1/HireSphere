const mongoose = require('mongoose');

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ratings: {
      technicalKnowledge: {
        type: Number,
        min: [0, 'Rating cannot be negative'],
        max: [30, 'Technical Knowledge max score is 30'],
        default: 0,
      },
      problemSolving: {
        type: Number,
        min: [0, 'Rating cannot be negative'],
        max: [25, 'Problem Solving max score is 25'],
        default: 0,
      },
      communication: {
        type: Number,
        min: [0, 'Rating cannot be negative'],
        max: [20, 'Communication max score is 20'],
        default: 0,
      },
      practicalSkills: {
        type: Number,
        min: [0, 'Rating cannot be negative'],
        max: [15, 'Practical Skills max score is 15'],
        default: 0,
      },
      confidenceApproach: {
        type: Number,
        min: [0, 'Rating cannot be negative'],
        max: [10, 'Confidence & Approach max score is 10'],
        default: 0,
      },
    },
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    comments: {
      type: String,
      default: '',
    },
    strengths: {
      type: [String],
      default: [],
    },
    areasForImprovement: {
      type: [String],
      default: [],
    },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Hold', 'Reject'],
      default: 'Hire',
    },
  },
  { timestamps: true }
);

// Pre-save calculate totalScore out of 100
interviewFeedbackSchema.pre('save', function (next) {
  const r = this.ratings || {};
  this.totalScore =
    (Number(r.technicalKnowledge) || 0) +
    (Number(r.problemSolving) || 0) +
    (Number(r.communication) || 0) +
    (Number(r.practicalSkills) || 0) +
    (Number(r.confidenceApproach) || 0);
  next();
});

module.exports = mongoose.model('InterviewFeedback', interviewFeedbackSchema);
