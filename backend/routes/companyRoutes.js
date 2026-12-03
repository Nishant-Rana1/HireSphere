const express = require('express');
const router = express.Router();
const {
  registerCompany,
  getMyCompany,
  getCompanyById,
  updateCompany,
  getAllCompanies,
} = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getAllCompanies);
router.post('/', protect, authorize('recruiter'), registerCompany);
router.get('/my', protect, authorize('recruiter'), getMyCompany);
router.get('/:id', getCompanyById);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateCompany);

module.exports = router;
