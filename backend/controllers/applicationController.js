const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');
const Interview = require('../models/Interview');
const { calculateMatchScore } = require('../utils/matchScore');
const logActivity = require('../utils/activityLogger');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Candidate)
exports.applyForJob = async (req, res, next) => {
  try {
    const candidateId = req.user.id;
    const { jobId, coverLetter, resumeUrl } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required to submit an application.',
      });
    }

    // Verify job exists and is active
    const job = await Job.findById(jobId).populate('companyId');
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.status !== 'active' || job.moderationStatus !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'This job posting is closed or unavailable. Applications are not being accepted.',
      });
    }

    if (job.deadline && new Date(job.deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'The deadline for this job posting has passed.',
      });
    }

    // Check duplicate application
    const existingApp = await Application.findOne({ jobId, candidateId });
    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job posting.',
        application: existingApp,
      });
    }

    // Get candidate profile
    const candidateProfile = await CandidateProfile.findOne({ userId: candidateId });
    const finalResumeUrl = resumeUrl || (candidateProfile ? candidateProfile.resumeUrl : '');

    if (!finalResumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload or provide a resume to apply for this job.',
      });
    }

    // Calculate match score
    const candidateSkills = candidateProfile ? candidateProfile.skills : [];
    const matchAnalysis = calculateMatchScore(candidateSkills, job.requiredSkills);

    const application = await Application.create({
      jobId,
      candidateId,
      resumeUrl: finalResumeUrl,
      coverLetter: coverLetter || '',
      status: 'Applied',
      matchScore: matchAnalysis.score,
      matchedSkills: matchAnalysis.matchedSkills,
      missingSkills: matchAnalysis.missingSkills,
      statusHistory: [
        {
          status: 'Applied',
          updatedBy: candidateId,
          updatedAt: new Date(),
          comment: 'Application submitted by candidate.',
        },
      ],
      appliedAt: new Date(),
      lastUpdated: new Date(),
    });

    // Increment job applicant count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

    // Send notification to Recruiter
    await Notification.create({
      userId: job.recruiterId,
      senderId: candidateId,
      title: 'New Job Application Received',
      message: `${req.user.name} applied for "${job.title}". Match Score: ${matchAnalysis.score}%.`,
      type: 'application',
      link: `/recruiter/jobs/${job._id}/applicants`,
      metadata: { applicationId: application._id, jobId: job._id },
    });

    // Send confirmation notification to Candidate
    await Notification.create({
      userId: candidateId,
      title: 'Application Submitted Successfully',
      message: `Your application for "${job.title}" at ${job.companyId ? job.companyId.name : 'the company'} was received.`,
      type: 'status_change',
      link: `/candidate/applications`,
      metadata: { applicationId: application._id, jobId: job._id },
    });

    await logActivity(candidateId, 'APPLICATION_SUBMITTED', 'Application', application._id, {
      jobTitle: job.title,
    }, req);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get candidate's own applications
// @route   GET /api/applications/my
// @access  Private (Candidate)
exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user.id })
      .populate({
        path: 'jobId',
        select: 'title location jobType salaryRange status deadline companyId',
        populate: {
          path: 'companyId',
          select: 'name logo location website',
        },
      })
      .sort({ appliedAt: -1 });

    // Also look up any scheduled interviews and hide unsent draft offer letters from candidates
    const appsWithInterviews = await Promise.all(
      applications.map(async (app) => {
        const interview = await Interview.findOne({ applicationId: app._id, status: { $ne: 'Cancelled' } })
          .sort({ createdAt: -1 });
        const appObj = app.toObject();
        if (appObj.offerLetter && !appObj.offerLetter.sentToCandidate) {
          delete appObj.offerLetter;
        }
        return {
          ...appObj,
          interview,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: appsWithInterviews.length,
      applications: appsWithInterviews,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all applications for a specific job (Recruiter)
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter or Admin)
exports.getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status, minScore, sortBy = 'appliedAt' } = req.query;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this job.',
      });
    }

    const filter = { jobId };
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (minScore) {
      filter.matchScore = { $gte: Number(minScore) };
    }

    let sortOptions = { appliedAt: -1 };
    if (sortBy === 'matchScore') {
      sortOptions = { matchScore: -1 };
    } else if (sortBy === 'oldest') {
      sortOptions = { appliedAt: 1 };
    }

    const applications = await Application.find(filter)
      .populate('candidateId', 'name email phone avatar')
      .sort(sortOptions);

    // Attach candidate profile details (skills, experience, headline)
    const detailedApplications = await Promise.all(
      applications.map(async (app) => {
        const profile = await CandidateProfile.findOne({ userId: app.candidateId._id });
        const interviews = await Interview.find({ applicationId: app._id });
        return {
          ...app.toObject(),
          candidateProfile: profile,
          interviews,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: detailedApplications.length,
      job,
      applications: detailedApplications,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update application status & recruiter notes
// @route   PATCH /api/applications/:id/status
// @access  Private (Recruiter or Admin)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, recruiterNotes, comment } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('jobId')
      .populate('candidateId', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const job = application.jobId;
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update status for this application.',
      });
    }

    const validStatuses = [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Selected',
      'Rejected',
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const previousStatus = application.status;
    if (status && status !== previousStatus) {
      application.status = status;
      application.statusHistory.push({
        status,
        updatedBy: req.user.id,
        updatedAt: new Date(),
        comment: comment || `Status updated to ${status} by recruiter`,
      });

      // Send status change notification to candidate
      await Notification.create({
        userId: application.candidateId._id,
        senderId: req.user.id,
        title: `Application Status Updated: ${status}`,
        message: `Your application status for "${job.title}" has been updated to "${status}".`,
        type: 'status_change',
        link: `/candidate/applications`,
        metadata: { applicationId: application._id, status },
      });
    }

    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }

    application.lastUpdated = new Date();
    await application.save();

    await logActivity(req.user.id, 'APPLICATION_STATUS_UPDATED', 'Application', application._id, {
      from: previousStatus,
      to: status,
      candidate: application.candidateId.name,
    }, req);

    res.status(200).json({
      success: true,
      message: `Application status updated to "${status}".`,
      application,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single application details
// @route   GET /api/applications/:id
// @access  Private (Candidate owner, Recruiter owner, or Admin)
exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'jobId',
        populate: { path: 'companyId' },
      })
      .populate('candidateId', 'name email phone avatar')
      .populate('statusHistory.updatedBy', 'name role');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    // Authorization check
    const isCandidate = application.candidateId._id.toString() === req.user.id;
    const isRecruiter = application.jobId?.recruiterId?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCandidate && !isRecruiter && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application.',
      });
    }

    const candidateProfile = await CandidateProfile.findOne({ userId: application.candidateId._id });
    const interviews = await Interview.find({ applicationId: application._id }).sort({ createdAt: -1 });

    const appObj = application.toObject();
    if (isCandidate && !isRecruiter && !isAdmin && appObj.offerLetter && !appObj.offerLetter.sentToCandidate) {
      delete appObj.offerLetter;
    }

    res.status(200).json({
      success: true,
      application: appObj,
      candidateProfile,
      interviews,
    });
  } catch (err) {
    next(err);
  }
};
