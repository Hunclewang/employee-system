const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin', 'hr', 'employee'), employeeController.getEmployees);
router.get('/:id', authorize('admin', 'hr', 'employee'), employeeController.getEmployeeById);
router.post('/', authorize('admin', 'hr'), employeeController.createEmployee);
router.put('/:id', authorize('admin', 'hr'), employeeController.updateEmployee);
router.delete('/:id', authorize('admin', 'hr'), employeeController.deleteEmployee);
router.post('/:id/resign', authorize('admin', 'hr', 'employee'), employeeController.submitResign);
router.post('/import', authorize('admin', 'hr'), employeeController.importEmployees);
router.get('/export', authorize('admin', 'hr'), employeeController.exportEmployees);
router.get('/managers/list', authorize('admin', 'hr'), employeeController.getManagers);

router.get('/approvals/pending', authorize('admin', 'hr', 'dept_leader'), employeeController.getPendingApprovals);
router.get('/approvals/my', authorize('admin', 'hr', 'dept_leader', 'employee'), employeeController.getMyApprovals);
router.get('/approvals/history', authorize('admin', 'hr'), employeeController.getApprovalHistory);
router.get('/approvals/:id', authorize('admin', 'hr', 'dept_leader'), employeeController.getApprovalById);
router.post('/approvals/:id/action', authorize('admin', 'hr', 'dept_leader'), employeeController.approveResign);

module.exports = router;
