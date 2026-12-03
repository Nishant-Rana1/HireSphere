const express = require('express');
const router = express.Router();
const {
  getRecruiterAnalytics,
  generateOfferLetter,
  sendOfferLetter,
  downloadOfferLetter,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/recruiter', protect, authorize('recruiter', 'admin'), getRecruiterAnalytics);
router.post('/offer-letter', protect, authorize('recruiter', 'admin'), generateOfferLetter);
router.post('/offer-letter/send', protect, authorize('recruiter', 'admin'), sendOfferLetter);
router.get('/offer-letter/:applicationId/download', protect, downloadOfferLetter);

module.exports = router;
