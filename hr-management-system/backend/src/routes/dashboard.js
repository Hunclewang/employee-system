const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/stats', authorize('admin', 'hr'), dashboardController.getDashboardStats);
router.get('/department-distribution', authorize('admin', 'hr'), dashboardController.getDepartmentDistribution);
router.get('/position-level-distribution', authorize('admin', 'hr'), dashboardController.getPositionLevelDistribution);
router.get('/hire-resign-trend', authorize('admin', 'hr'), dashboardController.getHireResignTrend);

module.exports = router;