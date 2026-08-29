const { body, validationResult } = require('express-validator');

// Validation rules for achievement creation/update
const validateAchievement = [
  body('title').notEmpty().isString().trim().withMessage('Achievement title is required'),
  body('description').optional().isString().trim(),
  body('category')
    .notEmpty()
    .isIn([
      'ACADEMIC',
      'SPORTS',
      'TECHNICAL',
      'LEADERSHIP',
      'VOLUNTEERING',
      'COMPETITION',
      'CERTIFICATION',
      'OTHER',
    ])
    .withMessage('Invalid achievement category'),
  body('date').optional().isISO8601().toDate().withMessage('Invalid date format'),
  body('organization').optional().isString().trim(),
  body('certificateUrl')
    .optional()
    .matches(/^https?:\/\/.+/)
    .withMessage('Invalid certificate URL'),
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
  validateAchievement,
  handleValidationErrors,
};
