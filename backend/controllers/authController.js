const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const logActivity = require('../utils/activityLogger');
const crypto = require('crypto');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, companyName } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();

    // Check if email exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Prevent unauthenticated privilege escalation to admin
    const assignedRole = ['recruiter', 'candidate'].includes(role) ? role : 'candidate';
    const approvalStatus = assignedRole === 'recruiter' ? 'pending' : 'approved';

    // Create user (recruiters always start as pending regardless of payload)
    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      role: assignedRole,
      phone: phone || '',
      approvalStatus,
    });

    // If candidate, initialize empty candidate profile
    if (assignedRole === 'candidate') {
      await CandidateProfile.create({
        userId: user._id,
        headline: '',
        bio: '',
        phone: phone || '',
        skills: [],
      });
    }

    // If recruiter and companyName provided, create company shell
    if (assignedRole === 'recruiter' && companyName) {
      try {
        const company = await Company.create({
          name: companyName.trim(),
          recruiterId: user._id,
          verificationStatus: 'pending',
        });
        user.companyId = company._id;
        await user.save();
      } catch (cErr) {
        console.warn('Company shell creation warning:', cErr.message);
      }
    }

    await logActivity(user._id, 'USER_REGISTERED', 'User', user._id, { role: assignedRole, approvalStatus }, req);

    if (assignedRole === 'recruiter') {
      // Notify admins about new recruiter approval request
      try {
        const admins = await User.find({ role: 'admin', status: 'active' }).select('_id');
        if (admins.length > 0) {
          await Notification.insertMany(
            admins.map((admin) => ({
              userId: admin._id,
              senderId: user._id,
              title: 'New Recruiter Approval Request',
              message: `${user.name}${companyName ? ` (${companyName})` : ''} registered as a recruiter and is waiting for admin approval.`,
              type: 'system',
              link: '/admin',
            }))
          );
        }
      } catch (nErr) {
        console.warn('Admin notification warning:', nErr.message);
      }

      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.resetPasswordToken;
      delete userObj.resetPasswordExpire;

      return res.status(201).json({
        success: true,
        requiresApproval: true,
        message: 'Your registration request has been submitted successfully. Please wait for admin approval.',
        user: userObj,
      });
    }

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Clean and normalize email input
    const cleanEmail = email.trim().toLowerCase();

    // Check user with password
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator.',
      });
    }

    if (user.status === 'deactivated') {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated.',
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Enforce admin approval for recruiters
    if (user.role === 'recruiter') {
      if (user.approvalStatus === 'pending') {
        return res.status(403).json({
          success: false,
          message: 'Your account is waiting for admin approval.',
        });
      }
      if (user.approvalStatus === 'rejected') {
        return res.status(403).json({
          success: false,
          message: 'Your registration request has been rejected. Please contact the admin.',
        });
      }
    }

    await logActivity(user._id, 'USER_LOGGED_IN', 'User', user._id, {}, req);

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let extraData = {};

    if (user.role === 'candidate') {
      const profile = await CandidateProfile.findOne({ userId: user._id });
      extraData.profile = profile;
    } else if (user.role === 'recruiter') {
      const company = await Company.findOne({ recruiterId: user._id });
      extraData.company = company;
    }

    res.status(200).json({
      success: true,
      user,
      ...extraData,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user basic profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {};
    if (req.body.name !== undefined) fieldsToUpdate.name = req.body.name;
    if (req.body.phone !== undefined) fieldsToUpdate.phone = req.body.phone;
    if (req.body.avatar !== undefined) fieldsToUpdate.avatar = req.body.avatar;

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      user,
      message: 'Profile updated successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.',
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const cleanEmail = (req.body.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address.',
      });
    }

    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email address.',
      });
    }

    if (user.status === 'suspended' || user.status === 'deactivated') {
      return res.status(403).json({
        success: false,
        message: `This account is currently ${user.status}. Please contact support.`,
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

    await user.save({ validateBeforeSave: false });

    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    await logActivity(user._id, 'PASSWORD_RESET_REQUESTED', 'User', user._id, {}, req);

    res.status(200).json({
      success: true,
      message: 'Password reset link generated successfully.',
      resetToken,
      resetUrl,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify reset password token validity
// @route   GET /api/auth/reset-password/:token
// @access  Public
exports.verifyResetToken = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link. Please request a new one.',
      });
    }

    res.status(200).json({
      success: true,
      email: user.email,
      message: 'Reset token is valid.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link. Please request a new one.',
      });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    await logActivity(user._id, 'PASSWORD_RESET_COMPLETED', 'User', user._id, {}, req);

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// Helper: send JWT in response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  delete userObj.resetPasswordToken;
  delete userObj.resetPasswordExpire;

  res.status(statusCode).json({
    success: true,
    token,
    user: userObj,
  });
};
