const { body, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

const registerValidation = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  validateRequest
];

const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  validateRequest
];

const updateProfileValidation = [
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('status')
    .optional()
    .isIn(['online', 'offline', 'away'])
    .withMessage('Status must be one of: online, offline, away'),
  
  body('avatar')
    .optional()
    .isString()
    .withMessage('Avatar must be a string'),
  
  validateRequest
];

const messageValidation = [
  body('content')
    .notEmpty()
    .withMessage('Message content cannot be empty')
    .isLength({ max: 4000 })
    .withMessage('Message cannot exceed 4000 characters'),
  
  body('type')
    .optional()
    .isIn(['TEXT', 'IMAGE', 'FILE', 'GIF', 'EMOJI'])
    .withMessage('Invalid message type'),
  
  validateRequest
];

const groupValidation = [
  body('name')
    .isLength({ min: 1, max: 50 })
    .withMessage('Group name must be between 1 and 50 characters'),
  
  body('description')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Group description cannot exceed 200 characters'),
  
  validateRequest
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  messageValidation,
  groupValidation,
  validateRequest
};
