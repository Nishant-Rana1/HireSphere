const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResume,
  getCandidateById,
} = require('../controllers/candidateController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { uploadResume: multerUploadResume } = require('../middleware/uploadMiddleware');

router.get('/profile', protect, authorize('candidate'), getProfile);
router.put('/profile', protect, authorize('candidate'), updateProfile);
router.post('/resume', protect, authorize('candidate'), multerUploadResume.single('resume'), uploadResume);
router.get('/:id', protect, authorize('recruiter', 'admin'), getCandidateById);

module.exports = router;
