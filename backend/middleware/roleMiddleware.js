// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before checking permissions.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this resource. Required role: ${roles.join(' or ')}.`,
      });
    }

    if (req.user.role === 'recruiter' && req.user.approvalStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        message:
          req.user.approvalStatus === 'rejected'
            ? 'Your registration request has been rejected. Please contact the admin.'
            : 'Your account is waiting for admin approval.',
      });
    }
    next();
  };
};
