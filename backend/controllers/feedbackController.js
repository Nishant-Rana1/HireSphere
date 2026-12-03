const InterviewFeedback = require('../models/InterviewFeedback');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const logActivity = require('../utils/activityLogger');

// @desc    Submit evaluation scorecard & feedback for an interview
// @route   POST /api/feedback
// @access  Private (Recruiter / Interviewer)
exports.submitFeedback = async (req, res, next) => {
  try {
    const {
      interviewId,
      ratings,
      comments,
      strengths,
      areasForImprovement,
      recommendation,
    } = req.body;

    const interview = await Interview.findById(interviewId).populate('jobId candidateId');
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found.',
      });
    }

    if (interview.interviewerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit evaluation for this interview.',
      });
    }

    // Check if feedback already exists for this interview
    let feedback = await InterviewFeedback.findOne({ interviewId });

    if (feedback) {
      // Update existing feedback
      feedback.ratings = ratings || feedback.ratings;
      feedback.comments = comments !== undefined ? comments : feedback.comments;
      feedback.strengths = Array.isArray(strengths) ? strengths : feedback.strengths;
      feedback.areasForImprovement = Array.isArray(areasForImprovement)
        ? areasForImprovement
        : feedback.areasForImprovement;
      feedback.recommendation = recommendation || feedback.recommendation;
      await feedback.save();
    } else {
      feedback = await InterviewFeedback.create({
        interviewId,
        applicationId: interview.applicationId,
        interviewerId: req.user.id,
        ratings: ratings || {},
        comments: comments || '',
        strengths: Array.isArray(strengths) ? strengths : [],
        areasForImprovement: Array.isArray(areasForImprovement) ? areasForImprovement : [],
        recommendation: recommendation || 'Hire',
      });
    }

    // Mark interview as 'Completed'
    interview.status = 'Completed';
    await interview.save();

    await logActivity(req.user.id, 'FEEDBACK_SUBMITTED', 'Feedback', feedback._id, {
      totalScore: feedback.totalScore,
      recommendation: feedback.recommendation,
      candidate: interview.candidateId.name,
    }, req);

    res.status(201).json({
      success: true,
      message: 'Interview evaluation scorecard submitted successfully.',
      feedback,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get feedback for a specific interview
// @route   GET /api/feedback/interview/:interviewId
// @access  Private (Recruiter owner or Admin)
exports.getFeedbackByInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.interviewId).populate('jobId', 'recruiterId');
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found.' });
    }

    const isInterviewer = interview.interviewerId?.toString() === req.user.id;
    const isJobRecruiter = interview.jobId?.recruiterId?.toString() === req.user.id;
    if (!isInterviewer && !isJobRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view feedback for this interview.',
      });
    }

    const feedback = await InterviewFeedback.findOne({ interviewId: req.params.interviewId })
      .populate('interviewerId', 'name email avatar')
      .populate('applicationId');

    res.status(200).json({
      success: true,
      feedback,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all evaluation feedbacks across all rounds for an application
// @route   GET /api/feedback/application/:applicationId
// @access  Private (Recruiter owner or Admin)
exports.getApplicationFeedbacks = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate('jobId', 'recruiterId');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (application.jobId?.recruiterId?.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view evaluation feedbacks for this application.',
      });
    }

    const feedbacks = await InterviewFeedback.find({ applicationId: req.params.applicationId })
      .populate('interviewId')
      .populate('interviewerId', 'name email avatar')
      .sort({ createdAt: 1 });

    const averageScore = feedbacks.length
      ? Math.round(feedbacks.reduce((acc, f) => acc + (f.totalScore || 0), 0) / feedbacks.length)
      : 0;

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      averageScore,
      feedbacks,
    });
  } catch (err) {
    next(err);
  }
};
