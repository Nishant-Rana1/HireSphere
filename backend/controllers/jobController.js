const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const CandidateProfile = require('../models/CandidateProfile');
const { calculateMatchScore } = require('../utils/matchScore');
const logActivity = require('../utils/activityLogger');

const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter)
exports.createJob = async (req, res, next) => {
  try {
    const recruiterId = req.user.id;

    // Verify company exists for this recruiter
    let company = await Company.findOne({ recruiterId });
    if (!company) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your company profile before creating job postings.',
      });
    }

    if (company.verificationStatus === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your company registration was rejected. You cannot post jobs.',
      });
    }

    const {
      title,
      description,
      requiredSkills,
      location,
      jobType,
      experienceLevel,
      experienceYears,
      salaryRange,
      responsibilities,
      qualifications,
      deadline,
      vacancyCount,
    } = req.body;

    const parsedSkills = Array.isArray(requiredSkills)
      ? requiredSkills
      : (requiredSkills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const job = await Job.create({
      title,
      description,
      companyId: company._id,
      recruiterId,
      requiredSkills: parsedSkills,
      location,
      jobType: jobType || 'Full-time',
      experienceLevel: experienceLevel || 'Mid-Level',
      experienceYears: experienceYears || { min: 0, max: 5 },
      salaryRange: salaryRange || { min: 0, max: 0, currency: 'INR', period: 'year' },
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
      qualifications: Array.isArray(qualifications) ? qualifications : [],
      deadline: deadline || null,
      vacancyCount: vacancyCount || 1,
      status: 'active',
      moderationStatus: 'approved',
    });

    await logActivity(recruiterId, 'JOB_CREATED', 'Job', job._id, { title }, req);

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully.',
      job,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all jobs with rich search, filters, sorting & pagination
// @route   GET /api/jobs
// @access  Public
exports.getAllJobs = async (req, res, next) => {
  try {
    const {
      keyword,
      location,
      jobType,
      experienceLevel,
      minSalary,
      maxSalary,
      companyId,
      sortBy = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const query = {
      status: 'active',
      moderationStatus: 'approved',
    };

    // Keyword search on title, description, or skills
    if (keyword) {
      const safeKeyword = escapeRegex(keyword);
      query.$or = [
        { title: { $regex: safeKeyword, $options: 'i' } },
        { description: { $regex: safeKeyword, $options: 'i' } },
        { requiredSkills: { $regex: safeKeyword, $options: 'i' } },
      ];
    }

    // Location filter
    if (location && location !== 'all') {
      query.location = { $regex: escapeRegex(location), $options: 'i' };
    }

    // Job type filter
    if (jobType && jobType !== 'all') {
      query.jobType = jobType;
    }

    // Experience level filter
    if (experienceLevel && experienceLevel !== 'all') {
      query.experienceLevel = experienceLevel;
    }

    // Company filter
    if (companyId) {
      query.companyId = companyId;
    }

    // Salary filters
    if (minSalary) {
      query['salaryRange.max'] = { $gte: Number(minSalary) };
    }
    if (maxSalary) {
      query['salaryRange.min'] = { $lte: Number(maxSalary) };
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // newest by default
    if (sortBy === 'salary-high') {
      sortOptions = { 'salaryRange.max': -1 };
    } else if (sortBy === 'salary-low') {
      sortOptions = { 'salaryRange.min': 1 };
    } else if (sortBy === 'deadline') {
      sortOptions = { deadline: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const jobs = await Job.find(query)
      .populate('companyId', 'name logo website industry location verificationStatus')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      jobs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single job by ID (includes candidate skill match score if token provided)
// @route   GET /api/jobs/:id
// @access  Public
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'name logo description website industry location size verificationStatus')
      .populate('recruiterId', 'name email phone avatar');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    let matchData = null;
    let hasApplied = false;

    // If request has logged in candidate
    if (req.user && req.user.role === 'candidate') {
      const profile = await CandidateProfile.findOne({ userId: req.user.id });
      if (profile) {
        matchData = calculateMatchScore(profile.skills, job.requiredSkills);
      }
      const existingApp = await Application.findOne({
        jobId: job._id,
        candidateId: req.user.id,
      });
      if (existingApp) {
        hasApplied = true;
      }
    }

    res.status(200).json({
      success: true,
      job,
      matchData,
      hasApplied,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter owner or Admin)
exports.updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    // Must be the posting recruiter or an admin
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job posting.',
      });
    }

    if (req.body.requiredSkills && !Array.isArray(req.body.requiredSkills)) {
      req.body.requiredSkills = req.body.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    // Whitelist allowed editable fields to prevent mass-assignment (e.g. moderationStatus, recruiterId, companyId)
    const allowedFields = [
      'title',
      'description',
      'requiredSkills',
      'location',
      'jobType',
      'experienceLevel',
      'experienceYears',
      'salaryRange',
      'responsibilities',
      'qualifications',
      'deadline',
      'vacancyCount',
      'status',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    await logActivity(req.user.id, 'JOB_UPDATED', 'Job', job._id, { title: job.title }, req);

    res.status(200).json({
      success: true,
      message: 'Job updated successfully.',
      job,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete or archive a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter owner or Admin)
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job posting.',
      });
    }

    // We can mark as archived/deleted or remove
    job.status = 'archived';
    await job.save();

    await logActivity(req.user.id, 'JOB_ARCHIVED', 'Job', job._id, { title: job.title }, req);

    res.status(200).json({
      success: true,
      message: 'Job posting has been archived.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Close a job posting
// @route   PATCH /api/jobs/:id/close
// @access  Private (Recruiter owner)
exports.closeJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to close this job posting.',
      });
    }

    job.status = job.status === 'closed' ? 'active' : 'closed';
    await job.save();

    await logActivity(req.user.id, 'JOB_STATUS_CHANGED', 'Job', job._id, { status: job.status }, req);

    res.status(200).json({
      success: true,
      message: `Job is now ${job.status}.`,
      job,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all jobs posted by the logged-in recruiter
// @route   GET /api/jobs/recruiter/my-jobs
// @access  Private (Recruiter)
exports.getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user.id })
      .populate('companyId', 'name logo')
      .sort({ createdAt: -1 });

    // Aggregate application count and status breakdown for each job
    const jobsWithStats = await Promise.all(
      jobs.map(async (job) => {
        const stats = await Application.aggregate([
          { $match: { jobId: job._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        const statusMap = {
          Applied: 0,
          'Under Review': 0,
          Shortlisted: 0,
          'Interview Scheduled': 0,
          Selected: 0,
          Rejected: 0,
        };

        let totalApplications = 0;
        stats.forEach((s) => {
          if (statusMap[s._id] !== undefined) {
            statusMap[s._id] = s.count;
          }
          totalApplications += s.count;
        });

        return {
          ...job.toObject(),
          totalApplications,
          statusBreakdown: statusMap,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: jobsWithStats.length,
      jobs: jobsWithStats,
    });
  } catch (err) {
    next(err);
  }
};
