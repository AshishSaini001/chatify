const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { updateProfileValidation } = require('../middleware/validation');
const {
  getUsers,
  getUserById,
  updateProfile,
  updateStatus,
  getOnlineUsers
} = require('../controllers/userController');

// Get all users (with search and pagination)
router.get('/', auth, getUsers);

// Get online users
router.get('/online', auth, getOnlineUsers);

// Get user by ID
router.get('/:id', auth, getUserById);

// Update profile
router.put('/update', auth, updateProfileValidation, updateProfile);

// Update status
router.put('/status', auth, updateStatus);

module.exports = router;
