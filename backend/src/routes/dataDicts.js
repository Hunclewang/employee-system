const express = require('express');
const router = express.Router();
const { getDataDicts, createDataDict, updateDataDict, deleteDataDict } = require('../controllers/dataDictController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getDataDicts);
router.post('/', authorize('admin'), createDataDict);
router.put('/:type/:value', authorize('admin'), updateDataDict);
router.delete('/:type/:value', authorize('admin'), deleteDataDict);

module.exports = router;
