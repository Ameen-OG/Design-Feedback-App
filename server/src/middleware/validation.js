const { validationResult, matchedData } = require('express-validator');

/**
 * Custom validation error handler middleware
 */
const validate = (validations) => {
  return async (req, res, next) => {
    // Execute all validations
    await Promise.all(validations.map(validation => validation.run(req)));

    // Check for validation errors
    const errors = validationResult(req);
    
    if (errors.isEmpty()) {
      // Attach sanitized data to request
      req.validatedData = matchedData(req);
      return next();
    }

    // Format errors for client response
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
    
    // Log validation errors in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Validation Errors:', JSON.stringify(formattedErrors, null, 2));
    }

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
      timestamp: new Date().toISOString()
    });
  };
};

/**
 * Sanitize request body - remove extra whitespace and trim strings
 */
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }
  next();
};

/**
 * Prevent XSS attacks by removing dangerous patterns
 */
const preventXSS = (req, res, next) => {
  const dangerousPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /onerror\s*=/gi,
    /onload\s*=/gi,
    /onclick\s*=/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /<object[^>]*>.*?<\/object>/gi,
    /<embed[^>]*>.*?<\/embed>/gi
  ];

  const sanitizeValue = (value) => {
    if (typeof value !== 'string') return value;
    
    let sanitized = value;
    dangerousPatterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });
    sanitized = sanitized.replace(/<[^>]*>/g, '');
    return sanitized;
  };

  // Sanitize body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeValue(req.body[key]);
      }
    });
  }

  // Sanitize query
  if (req.query && typeof req.query === 'object') {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = sanitizeValue(req.query[key]);
      }
    });
  }

  // Sanitize params
  if (req.params && typeof req.params === 'object') {
    Object.keys(req.params).forEach(key => {
      if (typeof req.params[key] === 'string') {
        req.params[key] = sanitizeValue(req.params[key]);
      }
    });
  }

  next();
};

module.exports = {
  validate,
  sanitizeBody,
  preventXSS
};