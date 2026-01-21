const express = require('express');
const router = express.Router();
const researchController = require('../controllers/researchController');
const auth = require('../middleware/auth');
// const rateLimiter = require('../middleware/rateLimiter'); // TODO: Implement if needed, or use global

// @route   POST api/research/start
// @desc    Start a new research job
// @access  Private
router.post('/start', auth, researchController.startResearch);

// @route   GET api/research/history
// @desc    Get user's research history
// @access  Private
router.get('/history', auth, researchController.getHistory);

module.exports = router;
