const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../middleware/validation');
const { register, login, getMe, logout } = require('../controllers/authController');

// Register
router.post('/register', registerValidation, register);

// Login
router.post('/login', loginValidation, login);

// Get current user
router.get('/me', auth, getMe);

// Logout
router.post('/logout', auth, logout);

module.exports = router;
