const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('admin', 'hr'));

router.get('/stats', dashboardController.getStats);
router.get('/department-distribution', dashboardController.getDepartmentDistribution);
router.get('/position-level-distribution', dashboardController.getPositionLevelDistribution);
router.get('/hire-resign-trend', dashboardController.getHireResignTrend);

module.exports = router;