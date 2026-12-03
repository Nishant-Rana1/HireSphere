const ActivityLog = require('../models/ActivityLog');

/**
 * Log platform activity
 * @param {ObjectId} userId - User initiating action
 * @param {String} action - Action name (e.g. 'JOB_CREATED', 'APPLICATION_SUBMITTED')
 * @param {String} entityType - Entity affected ('Job', 'Application', 'Company', etc.)
 * @param {ObjectId} entityId - Entity ID
 * @param {Object} details - Additional contextual details
 * @param {Object} req - Express request object for IP and UserAgent
 */
const logActivity = async (userId, action, entityType, entityId = null, details = {}, req = null) => {
  try {
    const ipAddress = req ? req.headers['x-forwarded-for'] || req.socket.remoteAddress : '';
    await ActivityLog.create({
      userId,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
    });
  } catch (err) {
    console.error('[ActivityLog Error]', err.message);
  }
};

module.exports = logActivity;
