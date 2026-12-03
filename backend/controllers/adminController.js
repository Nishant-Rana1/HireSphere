const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const logActivity = require('../utils/activityLogger');

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get platform-wide analytics & stats for Admin dashboard
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const candidateCount = await User.countDocuments({ role: 'candidate' });
    const recruiterCount = await User.countDocuments({ role: 'recruiter' });
    const adminCount = await User.countDocuments({ role: 'admin' });

    const totalCompanies = await Company.countDocuments();
    const pendingCompanies = await Company.countDocuments({ verificationStatus: 'pending' });
    const approvedCompanies = await Company.countDocuments({ verificationStatus: 'approved' });
    const rejectedCompanies = await Company.countDocuments({ verificationStatus: 'rejected' });

    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'active', moderationStatus: 'approved' });
    const closedJobs = await Job.countDocuments({ status: 'closed' });

    const totalApplications = await Application.countDocuments();
    const selectedApplications = await Application.countDocuments({ status: 'Selected' });
    const rejectedApplications = await Application.countDocuments({ status: 'Rejected' });

    const totalInterviews = await Interview.countDocuments();

    // Stage breakdown
    const stageCounts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Monthly user registration trend (past 6 months)
    const monthlyUsers = await User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          candidates: candidateCount,
          recruiters: recruiterCount,
          admins: adminCount,
        },
        companies: {
          total: totalCompanies,
          pending: pendingCompanies,
          approved: approvedCompanies,
          rejected: rejectedCompanies,
        },
        jobs: {
          total: totalJobs,
          active: activeJobs,
          closed: closedJobs,
        },
        applications: {
          total: totalApplications,
          selected: selectedApplications,
          rejected: rejectedApplications,
          conversionRate: totalApplications > 0
            ? Math.round((selectedApplications / totalApplications) * 100)
            : 0,
        },
        interviews: {
          total: totalInterviews,
        },
        stageCounts,
        monthlyUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users with filter & search
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (role && role !== 'all') query.role = role;
    if (status && status !== 'all') query.status = status;
    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const users = await User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .populate('companyId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user status (suspend, activate, deactivate)
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'deactivated', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value. Must be active, deactivated, or suspended.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password -resetPasswordToken -resetPasswordExpire');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    await logActivity(req.user.id, 'USER_STATUS_UPDATED', 'User', user._id, { status }, req);

    res.status(200).json({
      success: true,
      message: `User status changed to ${status}.`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// Helper to fetch recruiters by approval status without exposing sensitive fields
const fetchRecruitersByStatus = async (approvalStatus) => {
  const recruiters = await User.find({ role: 'recruiter', approvalStatus })
    .select('-password -resetPasswordToken -resetPasswordExpire')
    .populate('companyId', 'name location industry verificationStatus')
    .sort({ createdAt: -1 });

  // Fallback lookup in case a recruiter's company was created without linking User.companyId
  const missingCompanyIds = recruiters.filter((r) => !r.companyId).map((r) => r._id);
  let companyMap = new Map();
  if (missingCompanyIds.length > 0) {
    const companies = await Company.find({ recruiterId: { $in: missingCompanyIds } }).select('name recruiterId');
    companyMap = new Map(companies.map((c) => [String(c.recruiterId), c.name]));
  }

  return recruiters.map((r) => {
    const obj = r.toObject();
    obj.companyName = obj.companyId?.name || companyMap.get(String(obj._id)) || 'Not provided';
    return obj;
  });
};

// Helper to approve or reject a recruiter account
const updateRecruiterApprovalStatus = async (req, res, targetStatus) => {
  const recruiter = await User.findById(req.params.id).select('-password -resetPasswordToken -resetPasswordExpire');

  if (!recruiter || recruiter.role !== 'recruiter') {
    return res.status(404).json({
      success: false,
      message: 'Recruiter account not found.',
    });
  }

  recruiter.approvalStatus = targetStatus;
  await recruiter.save({ validateBeforeSave: false });
  await recruiter.populate('companyId', 'name location industry verificationStatus');

  await Notification.create({
    userId: recruiter._id,
    senderId: req.user.id,
    title: `Recruiter Registration ${targetStatus === 'approved' ? 'Approved' : 'Rejected'}`,
    message:
      targetStatus === 'approved'
        ? 'Your recruiter account has been approved by an administrator. You can now sign in and manage jobs.'
        : 'Your recruiter registration request has been rejected. Please contact the admin.',
    type: 'system',
    link: targetStatus === 'approved' ? '/recruiter' : '/login',
  });

  await logActivity(
    req.user.id,
    targetStatus === 'approved' ? 'RECRUITER_APPROVED' : 'RECRUITER_REJECTED',
    'User',
    recruiter._id,
    { approvalStatus: targetStatus, email: recruiter.email },
    req
  );

  const recruiterObj = recruiter.toObject();
  recruiterObj.companyName = recruiterObj.companyId?.name || 'Not provided';

  return res.status(200).json({
    success: true,
    message:
      targetStatus === 'approved'
        ? `Recruiter ${recruiter.name} approved successfully.`
        : `Recruiter ${recruiter.name} registration rejected.`,
    recruiter: recruiterObj,
  });
};

// @desc    Get all pending recruiter approval requests
// @route   GET /api/admin/recruiters/pending
// @access  Private (Admin)
exports.getPendingRecruiters = async (req, res, next) => {
  try {
    const recruiters = await fetchRecruitersByStatus('pending');
    res.status(200).json({ success: true, count: recruiters.length, recruiters });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all approved recruiters
// @route   GET /api/admin/recruiters/approved
// @access  Private (Admin)
exports.getApprovedRecruiters = async (req, res, next) => {
  try {
    const recruiters = await fetchRecruitersByStatus('approved');
    res.status(200).json({ success: true, count: recruiters.length, recruiters });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all rejected recruiters
// @route   GET /api/admin/recruiters/rejected
// @access  Private (Admin)
exports.getRejectedRecruiters = async (req, res, next) => {
  try {
    const recruiters = await fetchRecruitersByStatus('rejected');
    res.status(200).json({ success: true, count: recruiters.length, recruiters });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve a recruiter registration
// @route   PATCH /api/admin/recruiters/:id/approve
// @access  Private (Admin)
exports.approveRecruiter = async (req, res, next) => {
  try {
    await updateRecruiterApprovalStatus(req, res, 'approved');
  } catch (err) {
    next(err);
  }
};

// @desc    Reject a recruiter registration
// @route   PATCH /api/admin/recruiters/:id/reject
// @access  Private (Admin)
exports.rejectRecruiter = async (req, res, next) => {
  try {
    await updateRecruiterApprovalStatus(req, res, 'rejected');
  } catch (err) {
    next(err);
  }
};

// @desc    Get all companies for admin moderation
// @route   GET /api/admin/companies
// @access  Private (Admin)
exports.getAllCompaniesAdmin = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.verificationStatus = status;
    }
    if (search) {
      query.name = { $regex: escapeRegex(search), $options: 'i' };
    }

    const companies = await Company.find(query)
      .populate('recruiterId', 'name email phone avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify or reject company registration
// @route   PATCH /api/admin/companies/:id/verify
// @access  Private (Admin)
exports.verifyCompany = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification status.',
      });
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.',
      });
    }

    company.verificationStatus = status;
    company.rejectionReason = rejectionReason || '';
    company.verifiedAt = status === 'approved' ? new Date() : null;
    company.verifiedBy = req.user.id;
    await company.save();

    // Notify the recruiter
    await Notification.create({
      userId: company.recruiterId,
      senderId: req.user.id,
      title: `Company Verification ${status === 'approved' ? 'Approved!' : 'Update'}`,
      message: status === 'approved'
        ? `Congratulations! Your company "${company.name}" has been verified. You can now post jobs.`
        : `Your company verification request for "${company.name}" was ${status}. Reason: ${rejectionReason || 'Contact support for details.'}`,
      type: 'company_verification',
      link: `/recruiter/company`,
    });

    await logActivity(req.user.id, 'COMPANY_VERIFIED', 'Company', company._id, { status }, req);

    res.status(200).json({
      success: true,
      message: `Company verification status set to ${status}.`,
      company,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all jobs for admin moderation
// @route   GET /api/admin/jobs
// @access  Private (Admin)
exports.getAllJobsAdmin = async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate('companyId', 'name logo verificationStatus')
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Moderate job (approve, reject, remove)
// @route   PATCH /api/admin/jobs/:id/moderate
// @access  Private (Admin)
exports.moderateJob = async (req, res, next) => {
  try {
    const { moderationStatus, status } = req.body;

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    if (moderationStatus) job.moderationStatus = moderationStatus;
    if (status) job.status = status;

    await job.save();

    await logActivity(req.user.id, 'JOB_MODERATED', 'Job', job._id, { moderationStatus, status }, req);

    res.status(200).json({
      success: true,
      message: 'Job status updated by administrator.',
      job,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get platform activity logs
// @route   GET /api/admin/logs
// @access  Private (Admin)
exports.getActivityLogs = async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;
    const logs = await ActivityLog.find()
      .populate('userId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (err) {
    next(err);
  }
};
