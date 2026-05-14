const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approvalController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/pending', authorize('admin', 'hr', 'dept_leader'), approvalController.getPendingApprovals);
router.get('/my', authorize('admin', 'hr', 'employee'), approvalController.getMyApprovals);
router.get('/history', authorize('admin', 'hr'), approvalController.getApprovalHistory);
router.get('/:id', authorize('admin', 'hr', 'employee'), approvalController.getApprovalById);
router.put('/:id/approve', authorize('admin', 'hr', 'dept_leader'), approvalController.approveApproval);
router.put('/:id/reject', authorize('admin', 'hr', 'dept_leader'), approvalController.rejectApproval);

module.exports = router;