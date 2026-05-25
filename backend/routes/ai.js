const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  suggestReply,
  summarizeConversation,
  detectSpam,
  aiChatbot,
  smartReply,
  generateEmojiSuggestions
} = require('../controllers/aiController');

// Suggest replies for a message
router.post('/suggest-reply', auth, suggestReply);

// Summarize conversation
router.post('/summarize', auth, summarizeConversation);

// Detect spam in message
router.post('/detect-spam', auth, detectSpam);

// AI chatbot conversation
router.post('/chatbot', auth, aiChatbot);

// Generate smart reply
router.post('/smart-reply', auth, smartReply);

// Generate emoji suggestions
router.post('/emoji-suggestions', auth, generateEmojiSuggestions);

module.exports = router;
