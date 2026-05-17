const express = require('express');
const router = express.Router();
const { sendMessage, handleFollowUp } = require('../controllers/chatController');

router.post('/message', sendMessage);
router.post('/follow-up', handleFollowUp);

module.exports = router;
