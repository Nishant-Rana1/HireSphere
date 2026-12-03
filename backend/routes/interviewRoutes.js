const express = require('express');
const router = express.Router();
const {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  cancelInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('recruiter', 'admin'), scheduleInterview);
router.get('/my', protect, getMyInterviews);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateInterview);
router.patch('/:id/cancel', protect, authorize('recruiter', 'admin'), cancelInterview);

module.exports = router;
