const Application = require('../models/Application');
const Job = require('../models/Job');
const Company = require('../models/Company');
const User = require('../models/User');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const { generateOfferLetterHTML } = require('../utils/offerLetterTemplate');
const logActivity = require('../utils/activityLogger');

// @desc    Get recruiter hiring analytics and recruitment funnel
// @route   GET /api/analytics/recruiter
// @access  Private (Recruiter)
exports.getRecruiterAnalytics = async (req, res, next) => {
  try {
    const recruiterId = req.user.id;

    // Get all recruiter's jobs
    const jobs = await Job.find({ recruiterId }).select('_id title applicantCount status createdAt');
    const jobIds = jobs.map((j) => j._id);

    // Total jobs and active jobs
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter((j) => j.status === 'active').length;

    // Applications aggregate across recruiter's jobs
    const stageAggregation = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const stageMap = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Rejected: 0,
    };

    let totalApplications = 0;
    stageAggregation.forEach((item) => {
      if (stageMap[item._id] !== undefined) {
        stageMap[item._id] = item.count;
      }
      totalApplications += item.count;
    });

    // Funnel conversion rates
    const shortlistedCount = stageMap['Shortlisted'] + stageMap['Interview Scheduled'] + stageMap['Selected'];
    const interviewCount = stageMap['Interview Scheduled'] + stageMap['Selected'];
    const hiredCount = stageMap['Selected'];

    const funnel = [
      { stage: 'Applied', count: totalApplications, rate: 100 },
      {
        stage: 'Under Review',
        count: totalApplications - (stageMap['Applied'] || 0),
        rate: totalApplications > 0 ? Math.round(((totalApplications - stageMap['Applied']) / totalApplications) * 100) : 0,
      },
      {
        stage: 'Shortlisted',
        count: shortlistedCount,
        rate: totalApplications > 0 ? Math.round((shortlistedCount / totalApplications) * 100) : 0,
      },
      {
        stage: 'Interview Scheduled',
        count: interviewCount,
        rate: totalApplications > 0 ? Math.round((interviewCount / totalApplications) * 100) : 0,
      },
      {
        stage: 'Selected / Hired',
        count: hiredCount,
        rate: totalApplications > 0 ? Math.round((hiredCount / totalApplications) * 100) : 0,
      },
    ];

    // Applications per job ranking
    const topJobs = [...jobs]
      .sort((a, b) => b.applicantCount - a.applicantCount)
      .slice(0, 5)
      .map((j) => ({
        id: j._id,
        title: j.title,
        applicantCount: j.applicantCount,
        status: j.status,
      }));

    // Scheduled interviews count
    const scheduledInterviews = await Interview.countDocuments({
      interviewerId: recruiterId,
      status: { $in: ['Scheduled', 'Rescheduled'] },
    });

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        activeJobs,
        totalApplications,
        hiredCount,
        scheduledInterviews,
        stageMap,
        funnel,
        topJobs,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Helper: build and persist offer letter data on an approved/selected application
const buildAndSaveOfferLetter = async (req, { applicationId, annualSalary, startDate, specialConditions }) => {
  const application = await Application.findById(applicationId)
    .populate('jobId')
    .populate('candidateId', 'name email phone status');

  if (!application) {
    const err = new Error('Application not found.');
    err.statusCode = 404;
    throw err;
  }

  const job = application.jobId;
  if (!job) {
    const err = new Error('Associated job posting not found.');
    err.statusCode = 404;
    throw err;
  }

  if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
    const err = new Error('Not authorized to generate offer letter for this candidate.');
    err.statusCode = 403;
    throw err;
  }

  if (application.status !== 'Selected') {
    const err = new Error('Offer letters can only be generated for Selected candidates.');
    err.statusCode = 400;
    throw err;
  }

  const company = await Company.findById(job.companyId);
  if (company && company.verificationStatus === 'rejected') {
    const err = new Error('Your company verification was rejected. Offer letters cannot be issued.');
    err.statusCode = 403;
    throw err;
  }

  const referenceId = `HS-OFFER-${application._id.toString().slice(-6).toUpperCase()}`;
  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const resolvedSalary = Number(annualSalary) || (job.salaryRange ? job.salaryRange.max : 850000);
  const resolvedStartDate =
    startDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const offerData = {
    referenceId,
    candidateName: application.candidateId.name,
    candidateEmail: application.candidateId.email,
    companyName: company ? company.name : 'Company Name',
    companyLocation: company ? company.location : '',
    companyWebsite: company ? company.website : '',
    jobTitle: job.title,
    annualSalary: resolvedSalary,
    currency: (job.salaryRange && job.salaryRange.currency) || 'INR',
    startDate: resolvedStartDate,
    location: job.location,
    jobType: job.jobType,
    specialConditions: (specialConditions || '').trim(),
    recruiterName: req.user.name,
    recruiterEmail: req.user.email,
    issueDate,
  };

  const html = generateOfferLetterHTML(offerData);

  const existingOffer = application.offerLetter || {};
  application.offerLetter = {
    referenceId,
    annualSalary: resolvedSalary,
    currency: offerData.currency,
    startDate: resolvedStartDate,
    location: offerData.location,
    jobType: offerData.jobType,
    specialConditions: offerData.specialConditions,
    issueDate,
    companyName: offerData.companyName,
    companyLocation: offerData.companyLocation,
    companyWebsite: offerData.companyWebsite,
    jobTitle: offerData.jobTitle,
    recruiterName: offerData.recruiterName,
    recruiterEmail: offerData.recruiterEmail,
    html,
    generatedAt: new Date(),
    sentToCandidate: Boolean(existingOffer.sentToCandidate),
    sentAt: existingOffer.sentAt || null,
    sentBy: existingOffer.sentBy || null,
    candidateResponse: existingOffer.candidateResponse || 'pending',
    respondedAt: existingOffer.respondedAt || null,
  };

  await application.save();
  return { application, offerData, html };
};

// @desc    Generate printable/downloadable Offer Letter for a selected candidate
// @route   POST /api/analytics/offer-letter
// @access  Private (Recruiter or Admin)
exports.generateOfferLetter = async (req, res, next) => {
  try {
    const { applicationId, annualSalary, startDate, specialConditions, sendToCandidate } = req.body;
    const { application, offerData, html } = await buildAndSaveOfferLetter(req, {
      applicationId,
      annualSalary,
      startDate,
      specialConditions,
    });

    await logActivity(
      req.user.id,
      'OFFER_LETTER_GENERATED',
      'Application',
      application._id,
      {
        candidate: application.candidateId.name,
        jobTitle: offerData.jobTitle,
        referenceId: offerData.referenceId,
      },
      req
    );

    if (sendToCandidate) {
      await dispatchOfferNotificationAndState(req, application);
    }

    res.status(200).json({
      success: true,
      offerData,
      html,
      offerLetter: application.offerLetter,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
};

const dispatchOfferNotificationAndState = async (req, application) => {
  application.offerLetter.sentToCandidate = true;
  application.offerLetter.sentAt = new Date();
  application.offerLetter.sentBy = req.user.id;
  application.offerLetter.candidateResponse = 'pending';
  application.offerLetter.respondedAt = null;
  application.lastUpdated = new Date();
  application.statusHistory.push({
    status: application.status,
    updatedBy: req.user.id,
    updatedAt: new Date(),
    comment: `Official offer letter (${application.offerLetter.referenceId}) sent to candidate.`,
  });

  await application.save();

  const notif = await Notification.create({
    userId: application.candidateId._id || application.candidateId,
    senderId: req.user.id,
    title: 'Official Offer Letter Received!',
    message: `${application.offerLetter.companyName} has sent you an official offer letter for "${application.offerLetter.jobTitle}". View and download it in My Applications.`,
    type: 'status_change',
    link: '/candidate/applications',
  });

  if (req.io) {
    req.io.to(`user_${application.candidateId._id || application.candidateId}`).emit('new_notification', notif);
  }

  await logActivity(
    req.user.id,
    'OFFER_LETTER_SENT',
    'Application',
    application._id,
    {
      candidate: application.candidateId.name,
      jobTitle: application.offerLetter.jobTitle,
      referenceId: application.offerLetter.referenceId,
    },
    req
  );
};

// @desc    Send generated Offer Letter to the selected candidate
// @route   POST /api/analytics/offer-letter/send
// @access  Private (Recruiter or Admin)
exports.sendOfferLetter = async (req, res, next) => {
  try {
    const { applicationId, annualSalary, startDate, specialConditions } = req.body;
    const { application, offerData, html } = await buildAndSaveOfferLetter(req, {
      applicationId,
      annualSalary,
      startDate,
      specialConditions,
    });

    await dispatchOfferNotificationAndState(req, application);

    res.status(200).json({
      success: true,
      message: `Offer letter sent to ${application.candidateId.name} successfully.`,
      offerData,
      html,
      offerLetter: application.offerLetter,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
};

// @desc    Download Offer Letter HTML document (Recruiter, Admin, or Selected Candidate)
// @route   GET /api/analytics/offer-letter/:applicationId/download
// @access  Private
exports.downloadOfferLetter = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId)
      .populate('jobId', 'title recruiterId')
      .populate('candidateId', 'name');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isCandidateOwner = application.candidateId._id.toString() === req.user.id;
    const isRecruiterOwner = application.jobId?.recruiterId?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCandidateOwner && !isRecruiterOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this offer letter.',
      });
    }

    if (isCandidateOwner && !isRecruiterOwner && !isAdmin && !application.offerLetter?.sentToCandidate) {
      return res.status(403).json({
        success: false,
        message: 'This offer letter has not been sent by the recruiter yet.',
      });
    }

    if (!application.offerLetter?.html) {
      return res.status(404).json({
        success: false,
        message: 'Offer letter has not been generated yet.',
      });
    }

    const safeName = (application.candidateId.name || 'Candidate').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const safeRole = (application.offerLetter.jobTitle || 'Role').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `Offer_Letter_${safeName}_${safeRole}.html`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(application.offerLetter.html);
  } catch (err) {
    next(err);
  }
};
