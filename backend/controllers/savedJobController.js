const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const logActivity = require('../utils/activityLogger');

// @desc    Bookmark / save a job
// @route   POST /api/saved-jobs
// @access  Private (Candidate)
exports.saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    const existing = await SavedJob.findOne({ userId: req.user.id, jobId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Job is already saved in your wishlist.',
      });
    }

    const savedJob = await SavedJob.create({
      userId: req.user.id,
      jobId,
    });

    await logActivity(req.user.id, 'JOB_SAVED', 'Job', jobId, {}, req);

    res.status(201).json({
      success: true,
      message: 'Job saved to your wishlist.',
      savedJob,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove a saved job
// @route   DELETE /api/saved-jobs/:jobId
// @access  Private (Candidate)
exports.unsaveJob = async (req, res, next) => {
  try {
    const result = await SavedJob.findOneAndDelete({
      userId: req.user.id,
      jobId: req.params.jobId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Saved job not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job removed from your wishlist.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get candidate's saved jobs list
// @route   GET /api/saved-jobs
// @access  Private (Candidate)
exports.getMySavedJobs = async (req, res, next) => {
  try {
    const savedJobs = await SavedJob.find({ userId: req.user.id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'name logo location industry' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: savedJobs.length,
      savedJobs,
    });
  } catch (err) {
    next(err);
  }
};
