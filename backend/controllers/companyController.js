const Company = require('../models/Company');
const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');
const logActivity = require('../utils/activityLogger');

// @desc    Register a new company (Recruiter)
// @route   POST /api/companies
// @access  Private (Recruiter)
exports.registerCompany = async (req, res, next) => {
  try {
    const existingCompany = await Company.findOne({ recruiterId: req.user.id });
    if (existingCompany) {
      return res.status(400).json({
        success: false,
        message: 'You have already registered a company profile.',
        company: existingCompany,
      });
    }

    const { name, description, logo, website, industry, location, size } = req.body;

    const nameExists = await Company.findOne({ name });
    if (nameExists) {
      return res.status(400).json({
        success: false,
        message: 'A company with this name already exists.',
      });
    }

    const company = await Company.create({
      name,
      description: description || '',
      logo: logo || '',
      website: website || '',
      industry: industry || 'Technology',
      location: location || '',
      size: size || '11-50',
      recruiterId: req.user.id,
      verificationStatus: 'pending',
    });

    // Update user's companyId
    await User.findByIdAndUpdate(req.user.id, { companyId: company._id });

    await logActivity(req.user.id, 'COMPANY_REGISTERED', 'Company', company._id, { name }, req);

    res.status(201).json({
      success: true,
      message: 'Company profile created successfully and submitted for admin verification.',
      company,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recruiter's own company profile
// @route   GET /api/companies/my
// @access  Private (Recruiter)
exports.getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user.id });
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'No company profile found for this recruiter.',
      });
    }

    res.status(200).json({
      success: true,
      company,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get company by ID with active jobs
// @route   GET /api/companies/:id
// @access  Public
exports.getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.',
      });
    }

    const activeJobs = await Job.find({
      companyId: company._id,
      status: 'active',
      moderationStatus: 'approved',
    }).select('title location jobType experienceLevel salaryRange deadline createdAt');

    res.status(200).json({
      success: true,
      company,
      activeJobs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update company profile
// @route   PUT /api/companies/:id
// @access  Private (Recruiter owner or Admin)
exports.updateCompany = async (req, res, next) => {
  try {
    let company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.',
      });
    }

    // Check authorization: must be owner recruiter or admin
    if (company.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this company.',
      });
    }

    const allowedFields = ['name', 'description', 'logo', 'website', 'industry', 'location', 'size'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    await logActivity(req.user.id, 'COMPANY_UPDATED', 'Company', company._id, {}, req);

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully.',
      company,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all companies (for candidates to discover companies)
// @route   GET /api/companies
// @access  Public
exports.getAllCompanies = async (req, res, next) => {
  try {
    const { keyword, industry, location, page = 1, limit = 12 } = req.query;

    const query = { verificationStatus: 'approved' };

    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }
    if (industry) {
      query.industry = { $regex: industry, $options: 'i' };
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const companies = await Company.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Company.countDocuments(query);

    res.status(200).json({
      success: true,
      count: companies.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      companies,
    });
  } catch (err) {
    next(err);
  }
};
