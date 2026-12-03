const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const logActivity = require('../utils/activityLogger');

// @desc    Schedule an interview
// @route   POST /api/interviews
// @access  Private (Recruiter)
exports.scheduleInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      round,
      date,
      time,
      durationMinutes,
      interviewType,
      meetingLink,
      location,
      notes,
    } = req.body;

    const application = await Application.findById(applicationId).populate('jobId');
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
        message: 'Not authorized to schedule interviews for this application.',
      });
    }

    if (!date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both interview date and time.',
      });
    }

    const interview = await Interview.create({
      applicationId,
      jobId: job._id,
      candidateId: application.candidateId,
      interviewerId: req.user.id,
      round: round || 'Round 1 - Technical Interview',
      date,
      time,
      durationMinutes: durationMinutes || 45,
      interviewType: interviewType || 'Video',
      meetingLink: meetingLink || '',
      location: location || '',
      status: 'Scheduled',
      notes: notes || '',
    });

    // Update application status to 'Interview Scheduled'
    if (application.status !== 'Interview Scheduled') {
      application.status = 'Interview Scheduled';
      application.statusHistory.push({
        status: 'Interview Scheduled',
        updatedBy: req.user.id,
        updatedAt: new Date(),
        comment: `Interview scheduled for ${date} at ${time} (${round || 'Round 1'}).`,
      });
      await application.save();
    }

    // Send notification to candidate
    await Notification.create({
      userId: application.candidateId,
      senderId: req.user.id,
      title: 'Interview Scheduled!',
      message: `An interview for "${job.title}" has been scheduled on ${date} at ${time} (${interviewType || 'Video'}).`,
      type: 'interview',
      link: `/candidate/interviews`,
      metadata: { interviewId: interview._id, date, time },
    });

    await logActivity(req.user.id, 'INTERVIEW_SCHEDULED', 'Interview', interview._id, {
      jobTitle: job.title,
      date,
      time,
    }, req);

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully.',
      interview,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user's interviews (Candidate or Recruiter)
// @route   GET /api/interviews/my
// @access  Private
exports.getMyInterviews = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'candidate') {
      query.candidateId = req.user.id;
    } else if (req.user.role === 'recruiter') {
      query.interviewerId = req.user.id;
    } else if (req.user.role === 'admin') {
      // admin can view all
    }

    const interviews = await Interview.find(query)
      .populate({
        path: 'jobId',
        select: 'title location companyId',
        populate: { path: 'companyId', select: 'name logo' },
      })
      .populate('candidateId', 'name email phone avatar')
      .populate('interviewerId', 'name email phone')
      .populate('applicationId', 'status matchScore')
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update or Reschedule interview
// @route   PUT /api/interviews/:id
// @access  Private (Recruiter)
exports.updateInterview = async (req, res, next) => {
  try {
    let interview = await Interview.findById(req.params.id).populate('jobId');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found.',
      });
    }

    if (interview.interviewerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this interview.',
      });
    }

    const { date, time, durationMinutes, interviewType, meetingLink, location, notes, status } = req.body;

    const isRescheduled = (date && date !== interview.date) || (time && time !== interview.time);

    if (date) interview.date = date;
    if (time) interview.time = time;
    if (durationMinutes) interview.durationMinutes = durationMinutes;
    if (interviewType) interview.interviewType = interviewType;
    if (meetingLink !== undefined) interview.meetingLink = meetingLink;
    if (location !== undefined) interview.location = location;
    if (notes !== undefined) interview.notes = notes;

    if (status) {
      interview.status = status;
    } else if (isRescheduled) {
      interview.status = 'Rescheduled';
    }

    await interview.save();

    // Notify candidate
    await Notification.create({
      userId: interview.candidateId,
      senderId: req.user.id,
      title: isRescheduled ? 'Interview Rescheduled' : 'Interview Details Updated',
      message: `Your interview for "${interview.jobId.title}" is now set for ${interview.date} at ${interview.time}.`,
      type: 'interview',
      link: `/candidate/interviews`,
      metadata: { interviewId: interview._id, date: interview.date, time: interview.time },
    });

    await logActivity(req.user.id, 'INTERVIEW_UPDATED', 'Interview', interview._id, {
      date: interview.date,
      status: interview.status,
    }, req);

    res.status(200).json({
      success: true,
      message: 'Interview updated successfully.',
      interview,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel interview
// @route   PATCH /api/interviews/:id/cancel
// @access  Private (Recruiter)
exports.cancelInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate('jobId');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found.',
      });
    }

    if (interview.interviewerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this interview.',
      });
    }

    interview.status = 'Cancelled';
    await interview.save();

    await Notification.create({
      userId: interview.candidateId,
      senderId: req.user.id,
      title: 'Interview Cancelled',
      message: `Your interview for "${interview.jobId.title}" scheduled on ${interview.date} has been cancelled.`,
      type: 'interview',
      link: `/candidate/interviews`,
      metadata: { interviewId: interview._id },
    });

    await logActivity(req.user.id, 'INTERVIEW_CANCELLED', 'Interview', interview._id, {}, req);

    res.status(200).json({
      success: true,
      message: 'Interview cancelled successfully.',
      interview,
    });
  } catch (err) {
    next(err);
  }
};
