const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { 
  register, 
  login, 
  getMe, 
  updateDetails, 
  updatePassword,
  forgotPassword,
  resetPassword,
  logout 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// ========================================
// VALIDATION RULES
// ========================================

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required')
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail()
];

const resetPasswordValidation = [
  param('resettoken')
    .notEmpty().withMessage('Reset token is required')
    .isLength({ min: 40, max: 40 }).withMessage('Invalid reset token'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// ========================================
// PUBLIC ROUTES
// ========================================

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// ✅ New password reset routes
router.post('/forgotpassword', forgotPasswordValidation, forgotPassword);
router.put('/resetpassword/:resettoken', resetPasswordValidation, resetPassword);

// ========================================
// PRIVATE ROUTES (require authentication)
// ========================================

router.get('/me', protect, getMe);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);
router.get('/logout', protect, logout);

// Error handler for routes
router.use((err, req, res, next) => {
  if (err.message) {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }
  next(err);
});

module.exports = router;