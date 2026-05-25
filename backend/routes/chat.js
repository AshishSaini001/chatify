const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { messageValidation } = require('../middleware/validation');
const {
  getChatHistory,
  sendMessage,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  getUnreadCount,
  getChatList
} = require('../controllers/chatController');

// Initialize routes with io instance
const initializeChatRoutes = (io) => {
  // Get chat list (all conversations)
  router.get('/list', auth, getChatList);

  // Get chat history with specific user
  router.get('/:userId', auth, getChatHistory);

  // Send message (with io instance)
  router.post('/send', auth, messageValidation, (req, res) => sendMessage(req, res, io));

  // Edit message (with io instance)
  router.put('/edit/:messageId', auth, messageValidation, (req, res) => editMessage(req, res, io));

  // Delete message (with io instance)
  router.delete('/delete/:messageId', auth, (req, res) => deleteMessage(req, res, io));

  // Add reaction to message (with io instance)
  router.post('/react/:messageId', auth, (req, res) => addReaction(req, res, io));

  // Remove reaction from message (with io instance)
  router.delete('/react/:messageId/:emoji', auth, (req, res) => removeReaction(req, res, io));

  // Get unread messages count
  router.get('/unread/count', auth, getUnreadCount);

  return router;
};

module.exports = initializeChatRoutes;
