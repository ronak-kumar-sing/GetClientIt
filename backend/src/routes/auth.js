const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// @route   POST api/auth/google
// @desc    Authenticate with Google
// @access  Public
router.post('/google', authController.googleAuth);

// @route   GET api/auth/verify
// @desc    Verify user token
// @access  Private
router.get('/verify', auth, authController.verifyToken);

module.exports = router;
