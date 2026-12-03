const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getAllUsers,
  updateUserStatus,
  getPendingRecruiters,
  getApprovedRecruiters,
  getRejectedRecruiters,
  approveRecruiter,
  rejectRecruiter,
  getAllCompaniesAdmin,
  verifyCompany,
  getAllJobsAdmin,
  moderateJob,
  getActivityLogs,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getDashboardAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/recruiters/pending', getPendingRecruiters);
router.get('/recruiters/approved', getApprovedRecruiters);
router.get('/recruiters/rejected', getRejectedRecruiters);
router.patch('/recruiters/:id/approve', approveRecruiter);
router.patch('/recruiters/:id/reject', rejectRecruiter);
router.get('/companies', getAllCompaniesAdmin);
router.patch('/companies/:id/verify', verifyCompany);
router.get('/jobs', getAllJobsAdmin);
router.patch('/jobs/:id/moderate', moderateJob);
router.get('/logs', getActivityLogs);

module.exports = router;
