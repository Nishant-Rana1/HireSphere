const CandidateProfile = require('../models/CandidateProfile');
const User = require('../models/User');
const { parseResume } = require('../utils/resumeParser');
const logActivity = require('../utils/activityLogger');
const path = require('path');

const parseSafeDate = (val) => {
  if (!val) return null;
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;
  const str = String(val).trim();
  if (!str || /^(present|current|now|ongoing|till date)$/i.test(str)) return null;
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
};

const parseSafeYear = (val) => {
  if (val === undefined || val === null || val === '') return undefined;
  const num = parseInt(val, 10);
  return Number.isFinite(num) && num >= 1950 && num <= 2100 ? num : undefined;
};

const normalizeStringArray = (val) => {
  if (Array.isArray(val)) {
    return val.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

// @desc    Get logged in candidate's profile
// @route   GET /api/candidate/profile
// @access  Private (Candidate)
exports.getProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user.id }).populate(
      'userId',
      'name email phone avatar status'
    );

    if (!profile) {
      profile = await CandidateProfile.create({
        userId: req.user.id,
        skills: [],
      });
      await profile.populate('userId', 'name email phone avatar status');
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update candidate profile
// @route   PUT /api/candidate/profile
// @access  Private (Candidate)
exports.updateProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user.id });

    if (!profile) {
      profile = new CandidateProfile({ userId: req.user.id });
    }

    const {
      name,
      headline,
      bio,
      phone,
      location,
      totalExperienceYears,
      skills,
      education,
      experience,
      certifications,
      projects,
      profileLinks,
      achievements,
      awards,
    } = req.body;

    if (headline !== undefined) profile.headline = headline;
    if (bio !== undefined) profile.bio = bio;
    if (phone !== undefined) profile.phone = phone;
    if (location !== undefined) profile.location = location;
    if (totalExperienceYears !== undefined) {
      const yrs = parseFloat(totalExperienceYears);
      profile.totalExperienceYears = Number.isFinite(yrs) && yrs >= 0 ? Math.round(yrs * 10) / 10 : 0;
    }

    if (skills !== undefined) {
      profile.skills = normalizeStringArray(skills);
    }

    if (education !== undefined && Array.isArray(education)) {
      profile.education = education
        .filter((edu) => edu && (edu.degree?.trim() || edu.institution?.trim() || edu.fieldOfStudy?.trim()))
        .map((edu) => ({
          degree: (edu.degree || '').trim(),
          institution: (edu.institution || '').trim(),
          fieldOfStudy: (edu.fieldOfStudy || '').trim(),
          location: (edu.location || '').trim(),
          startYear: parseSafeYear(edu.startYear),
          endYear: parseSafeYear(edu.endYear),
          grade: (edu.grade || '').trim(),
        }));
    }

    if (experience !== undefined && Array.isArray(experience)) {
      profile.experience = experience
        .filter((exp) => exp && (exp.title?.trim() || exp.company?.trim() || exp.description?.trim()))
        .map((exp) => {
          const isCurrent = Boolean(exp.current);
          return {
            title: (exp.title || '').trim(),
            company: (exp.company || '').trim(),
            location: (exp.location || '').trim(),
            employmentType: (exp.employmentType || '').trim(),
            startDate: parseSafeDate(exp.startDate),
            endDate: isCurrent ? null : parseSafeDate(exp.endDate),
            current: isCurrent,
            description: (exp.description || '').trim(),
          };
        });
    }

    if (certifications !== undefined && Array.isArray(certifications)) {
      profile.certifications = certifications
        .filter((cert) => cert && (cert.name?.trim() || cert.issuingOrg?.trim()))
        .map((cert) => ({
          name: (cert.name || '').trim(),
          issuingOrg: (cert.issuingOrg || '').trim(),
          issueDate: parseSafeDate(cert.issueDate),
          expirationDate: parseSafeDate(cert.expirationDate),
          credentialId: (cert.credentialId || '').trim(),
          credentialUrl: (cert.credentialUrl || '').trim(),
        }));
    }

    if (projects !== undefined && Array.isArray(projects)) {
      profile.projects = projects
        .filter((proj) => proj && (proj.title?.trim() || proj.description?.trim()))
        .map((proj) => ({
          title: (proj.title || '').trim(),
          description: (proj.description || '').trim(),
          link: (proj.link || '').trim(),
          technologies: normalizeStringArray(proj.technologies),
        }));
    }

    if (profileLinks !== undefined) {
      profile.profileLinks = {
        linkedin: (profileLinks.linkedin || '').trim(),
        github: (profileLinks.github || '').trim(),
        portfolio: (profileLinks.portfolio || '').trim(),
        twitter: (profileLinks.twitter || '').trim(),
      };
    }

    if (achievements !== undefined) {
      profile.achievements = normalizeStringArray(achievements);
    }

    if (awards !== undefined) {
      profile.awards = normalizeStringArray(awards);
    }

    // Trigger pre-save recalculation
    await profile.save();

    // Sync name and phone with User model when provided
    const userUpdates = {};
    if (name !== undefined && String(name).trim()) userUpdates.name = String(name).trim();
    if (phone !== undefined) userUpdates.phone = phone;
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.user.id, userUpdates);
    }

    await profile.populate('userId', 'name email phone avatar status');

    await logActivity(req.user.id, 'PROFILE_UPDATED', 'CandidateProfile', profile._id, {}, req);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      profile,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload candidate resume (PDF) with automatic AI/heuristic parsing
// @route   POST /api/candidate/resume
// @access  Private (Candidate)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a PDF or Word document for your resume.',
      });
    }

    const resumeRelativePath = `/uploads/resumes/${req.file.filename}`;
    const resumeAbsolutePath = req.file.path;

    let profile = await CandidateProfile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user.id });
    }

    profile.resumeUrl = resumeRelativePath;
    profile.resumeOriginalName = req.file.originalname;
    profile.resumeUploadedAt = new Date();
    await profile.save();

    // Run resume parser on the uploaded PDF
    let parsedInfo = null;
    if (path.extname(req.file.originalname).toLowerCase() === '.pdf') {
      const parseResult = await parseResume(resumeAbsolutePath);
      if (parseResult.success) {
        parsedInfo = parseResult.data;
      }
    }

    await logActivity(req.user.id, 'RESUME_UPLOADED', 'CandidateProfile', profile._id, {
      fileName: req.file.originalname,
    }, req);

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      resumeUrl: resumeRelativePath,
      resumeOriginalName: req.file.originalname,
      parsedData: parsedInfo, // For review by candidate before applying/saving!
      profile,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get candidate profile by ID (for Recruiter viewing applicant)
// @route   GET /api/candidate/:id
// @access  Private (Recruiter or Admin)
exports.getCandidateById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Candidate user not found.',
      });
    }

    const profile = await CandidateProfile.findOne({ userId: user._id });

    res.status(200).json({
      success: true,
      user,
      profile,
    });
  } catch (err) {
    next(err);
  }
};
