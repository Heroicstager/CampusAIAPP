const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, chatController.chat);

module.exports = router;
