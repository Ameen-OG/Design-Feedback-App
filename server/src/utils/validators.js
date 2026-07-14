const { body, param, query, validationResult } = require('express-validator');

/**
 * Custom validation error handler
 */
const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Format errors
    const formattedErrors = {};
    errors.array().forEach(error => {
      const field = error.path || error.param || 'unknown';
      if (!formattedErrors[field]) {
        formattedErrors[field] = [];
      }
      formattedErrors[field].push({
        message: error.msg,
        value: error.value,
        location: error.location || 'body'
      });
    });

    res.status(400).json({
      success: false,
      errors: formattedErrors,
      message: 'Validation failed'
    });
  };
};

// ========================================
// AUTH VALIDATORS
// ========================================

const authValidators = {
  register: [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),

    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail()
      .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters'),

    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
      .isLength({ max: 50 }).withMessage('Password cannot exceed 50 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
  ],

  login: [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail(),

    body('password')
      .notEmpty().withMessage('Password is required')
  ],

  updateDetails: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),

    body('email')
      .optional()
      .trim()
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail()
      .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters')
  ],

  updatePassword: [
    body('currentPassword')
      .notEmpty().withMessage('Current password is required'),

    body('newPassword')
      .notEmpty().withMessage('New password is required')
      .isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
      .isLength({ max: 50 }).withMessage('New password cannot exceed 50 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
      .custom((value, { req }) => {
        if (value === req.body.currentPassword) {
          throw new Error('New password must be different from current password');
        }
        return true;
      })
  ],

  forgotPassword: [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail()
  ],

  resetPassword: [
    param('resettoken')
      .notEmpty().withMessage('Reset token is required')
      .isLength({ min: 40, max: 40 }).withMessage('Invalid reset token'),

    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
      .isLength({ max: 50 }).withMessage('Password cannot exceed 50 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
  ]
};

// ========================================
// DESIGN VALIDATORS
// ========================================

const designValidators = {
  create: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters')
      .escape(),

    body('isPublic')
      .optional()
      .isBoolean().withMessage('isPublic must be a boolean')
  ],

  update: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),

    body('title')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters')
      .escape(),

    body('isPublic')
      .optional()
      .isBoolean().withMessage('isPublic must be a boolean')
  ],

  getById: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format')
  ],

  delete: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format')
  ],

  getAll: [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('Page must be a positive integer')
      .toInt(),

    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
      .toInt(),

    query('search')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('Search term cannot exceed 100 characters')
      .escape(),

    query('sort')
      .optional()
      .isIn(['createdAt', '-createdAt', 'title', '-title', 'updatedAt', '-updatedAt'])
      .withMessage('Invalid sort field')
  ],

  export: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format')
  ]
};

// ========================================
// ANNOTATION VALIDATORS
// ========================================

const annotationValidators = {
  add: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),

    body('x')
      .notEmpty().withMessage('X coordinate is required')
      .isFloat({ min: 0, max: 100 }).withMessage('X coordinate must be between 0 and 100'),

    body('y')
      .notEmpty().withMessage('Y coordinate is required')
      .isFloat({ min: 0, max: 100 }).withMessage('Y coordinate must be between 0 and 100'),

    body('comment')
      .trim()
      .notEmpty().withMessage('Comment is required')
      .isLength({ min: 1, max: 500 }).withMessage('Comment must be between 1 and 500 characters')
      .escape()
  ],

  get: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),
    param('annotationId')
      .isMongoId().withMessage('Invalid annotation ID format')
  ],

  update: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),
    param('annotationId')
      .isMongoId().withMessage('Invalid annotation ID format'),

    body('comment')
      .trim()
      .notEmpty().withMessage('Comment is required')
      .isLength({ min: 1, max: 500 }).withMessage('Comment must be between 1 and 500 characters')
      .escape()
  ],

  delete: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),
    param('annotationId')
      .isMongoId().withMessage('Invalid annotation ID format')
  ],

  regenerateAI: [
    param('id')
      .isMongoId().withMessage('Invalid design ID format'),
    param('annotationId')
      .isMongoId().withMessage('Invalid annotation ID format')
  ]
};

// ========================================
// BULK OPERATION VALIDATORS
// ========================================

const bulkValidators = {
  delete: [
    body('ids')
      .isArray().withMessage('ids must be an array')
      .notEmpty().withMessage('ids array cannot be empty')
      .custom((ids) => {
        if (!ids.every(id => /^[0-9a-fA-F]{24}$/.test(id))) {
          throw new Error('Invalid ID format in array');
        }
        return true;
      })
      .custom((ids) => {
        // Remove duplicates
        const uniqueIds = [...new Set(ids)];
        if (uniqueIds.length !== ids.length) {
          throw new Error('Duplicate IDs found');
        }
        return true;
      })
  ],

  updatePublic: [
    body('ids')
      .isArray().withMessage('ids must be an array')
      .notEmpty().withMessage('ids array cannot be empty')
      .custom((ids) => {
        if (!ids.every(id => /^[0-9a-fA-F]{24}$/.test(id))) {
          throw new Error('Invalid ID format in array');
        }
        return true;
      }),

    body('isPublic')
      .notEmpty().withMessage('isPublic is required')
      .isBoolean().withMessage('isPublic must be a boolean')
  ]
};

// ========================================
// FILE VALIDATORS
// ========================================

const fileValidators = {
  image: [
    body('image')
      .custom((value, { req }) => {
        if (!req.file) {
          throw new Error('Image file is required');
        }

        // Check file size (10MB)
        if (req.file.size > 10 * 1024 * 1024) {
          throw new Error('Image size must be less than 10MB');
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(req.file.mimetype)) {
          throw new Error('Image must be JPEG, PNG, GIF, or WebP');
        }

        return true;
      })
  ]
};

// ========================================
// ID VALIDATORS
// ========================================

const idValidators = {
  mongoId: [
    param('id')
      .isMongoId().withMessage('Invalid ID format')
  ]
};

// ========================================
// EXPORT ALL VALIDATORS
// ========================================

module.exports = {
  validate,
  authValidators,
  designValidators,
  annotationValidators,
  bulkValidators,
  fileValidators,
  idValidators
};