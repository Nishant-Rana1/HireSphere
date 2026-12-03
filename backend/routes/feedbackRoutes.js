const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getFeedbackByInterview,
  getApplicationFeedbacks,
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('recruiter', 'admin'), submitFeedback);
router.get('/interview/:interviewId', protect, authorize('recruiter', 'admin'), getFeedbackByInterview);
router.get('/application/:applicationId', protect, authorize('recruiter', 'admin'), getApplicationFeedbacks);

module.exports = router;
