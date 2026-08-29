const { body, validationResult } = require('express-validator');

// Validation rules for support request creation
const validateSupportRequest = [
  body('category')
    .notEmpty()
    .isIn(['ACADEMIC', 'CAREER', 'FINANCIAL', 'PERSONAL', 'TECHNICAL', 'COLLEGE', 'OTHER'])
    .withMessage('Invalid support category'),
  body('subject').notEmpty().isString().trim().withMessage('Support subject is required'),
  body('description')
    .notEmpty()
    .isString()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Invalid priority level'),
];

// Validation rules for support request status update
const validateSupportRequestUpdate = [
  body('status')
    .optional()
    .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'])
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Invalid priority level'),
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  validateSupportRequest,
  validateSupportRequestUpdate,
  handleValidationErrors,
};
