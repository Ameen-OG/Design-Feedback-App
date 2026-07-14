const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const designController = require('../controllers/designController');
const { validate } = require('../utils/validators');

// ========================================
// VALIDATION RULES
// ========================================

const createDesignValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

const updateDesignValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid design ID format'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

const idValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid design ID format')
];

const getAllValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term cannot exceed 100 characters')
    .escape(),
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'title', '-title', 'updatedAt', '-updatedAt'])
    .withMessage('Invalid sort field')
];

const annotationValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid design ID format'),
  body('x')
    .notEmpty()
    .withMessage('X coordinate is required')
    .isFloat({ min: 0, max: 100 })
    .withMessage('X coordinate must be between 0 and 100'),
  body('y')
    .notEmpty()
    .withMessage('Y coordinate is required')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Y coordinate must be between 0 and 100'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Comment is required')
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters')
    .escape()
];

const annotationIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid design ID format'),
  param('annotationId')
    .isMongoId()
    .withMessage('Invalid annotation ID format')
];

const updateAnnotationValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid design ID format'),
  param('annotationId')
    .isMongoId()
    .withMessage('Invalid annotation ID format'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Comment is required')
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters')
    .escape()
];

const bulkDeleteValidation = [
  body('ids')
    .isArray()
    .withMessage('ids must be an array')
    .notEmpty()
    .withMessage('ids array cannot be empty')
    .custom((ids) => {
      if (!ids.every(id => /^[0-9a-fA-F]{24}$/.test(id))) {
        throw new Error('Invalid ID format in array');
      }
      return true;
    })
];

const bulkUpdatePublicValidation = [
  body('ids')
    .isArray()
    .withMessage('ids must be an array')
    .notEmpty()
    .withMessage('ids array cannot be empty')
    .custom((ids) => {
      if (!ids.every(id => /^[0-9a-fA-F]{24}$/.test(id))) {
        throw new Error('Invalid ID format in array');
      }
      return true;
    }),
  body('isPublic')
    .notEmpty()
    .withMessage('isPublic is required')
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

const fileValidation = [
  body('image').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('Image file is required');
    }
    if (req.file.size > 10 * 1024 * 1024) {
      throw new Error('Image size must be less than 10MB');
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      throw new Error('Image must be JPEG, PNG, GIF, or WebP');
    }
    return true;
  })
];

// ========================================
// DESIGN ROUTES - ORDER MATTERS!
// ========================================

// ✅ 1. BULK OPERATIONS (must come first - before any :id routes)
router.delete(
  '/bulk/delete',
  protect,
  validate(bulkDeleteValidation),
  designController.bulkDeleteDesigns
);

router.put(
  '/bulk/update-public',
  protect,
  validate(bulkUpdatePublicValidation),
  designController.bulkUpdatePublicStatus
);

// ✅ 2. STATISTICS ROUTES
router.get(
  '/stats/overview',
  protect,
  designController.getDesignStats
);

router.get(
  '/stats/annotations',
  protect,
  designController.getAnnotationStats
);

// ✅ 3. PUBLIC DESIGNS
router.get(
  '/public',
  validate(getAllValidation),
  designController.getPublicDesigns
);

// ✅ 4. REGULAR DESIGN ROUTES (with :id parameter - must come LAST)
router.post(
  '/',
  protect,
  upload.single('image'),
  validate([...createDesignValidation, ...fileValidation]),
  designController.createDesign
);

router.get(
  '/',
  protect,
  validate(getAllValidation),
  designController.getAllDesigns
);

router.get(
  '/:id',
  protect,
  validate(idValidation),
  designController.getDesign
);

router.put(
  '/:id',
  protect,
  validate(updateDesignValidation),
  designController.updateDesign
);

router.delete(
  '/:id',
  protect,
  validate(idValidation),
  designController.deleteDesign
);

router.get(
  '/:id/export',
  protect,
  validate(idValidation),
  designController.exportDesign
);

// ========================================
// ANNOTATION ROUTES (with :id parameter)
// ========================================

router.post(
  '/:id/annotations',
  protect,
  validate(annotationValidation),
  designController.addAnnotation
);

router.get(
  '/:id/annotations',
  protect,
  validate(idValidation),
  designController.getAnnotations
);

router.get(
  '/:id/annotations/:annotationId',
  protect,
  validate(annotationIdValidation),
  designController.getAnnotation
);

router.put(
  '/:id/annotations/:annotationId',
  protect,
  validate(updateAnnotationValidation),
  designController.updateAnnotation
);

router.delete(
  '/:id/annotations/:annotationId',
  protect,
  validate(annotationIdValidation),
  designController.deleteAnnotation
);

router.post(
  '/:id/annotations/:annotationId/regenerate-ai',
  protect,
  validate(annotationIdValidation),
  designController.regenerateAISuggestion
);

module.exports = router;