const express = require('express');
const router = express.Router();
const chatController = require('./controllers/chatController');

router.post('/chat', chatController.chat);
router.post('/escalate', chatController.escalate);
router.get('/session/:id', chatController.getSession);

module.exports = router;
