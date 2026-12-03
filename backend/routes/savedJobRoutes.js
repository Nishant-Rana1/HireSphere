const express = require('express');
const router = express.Router();
const {
  saveJob,
  unsaveJob,
  getMySavedJobs,
} = require('../controllers/savedJobController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('candidate'), saveJob);
router.delete('/:jobId', protect, authorize('candidate'), unsaveJob);
router.get('/', protect, authorize('candidate'), getMySavedJobs);

module.exports = router;
