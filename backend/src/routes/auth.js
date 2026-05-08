const express = require('express');
const router = express.Router();
const { login, refreshTokenHandler, getCurrentUser, changePassword, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/login', login);
router.post('/refresh-token', refreshTokenHandler);
router.get('/current-user', authenticate, getCurrentUser);
router.post('/change-password', authenticate, changePassword);
router.put('/profile', authenticate, updateProfile);

module.exports = router;
