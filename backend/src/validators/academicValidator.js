const { body, validationResult } = require('express-validator');

// Validation rules for academic record creation/update
const validateAcademicRecord = [
  body('academicYear')
    .notEmpty()
    .isString()
    .withMessage('Academic year is required'),
  body('className').notEmpty().isString().withMessage('Class name is required'),
  body('institution').optional().isString(),
  body('subjects')
    .notEmpty()
    .isArray({ min: 1 })
    .withMessage('At least one subject is required'),
  body('subjects.*.name')
    .notEmpty()
    .isString()
    .withMessage('Subject name is required'),
  body('subjects.*.marks')
    .notEmpty()
    .isInt({ min: 0, max: 100 })
    .withMessage('Marks must be between 0 and 100'),
  body('subjects.*.grade')
    .optional()
    .isIn(['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'])
    .withMessage('Invalid grade'),
  body('percentage')
    .notEmpty()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Percentage must be between 0 and 100'),
  body('attendance')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Attendance must be between 0 and 100'),
  body('achievements').optional().isArray().withMessage('Achievements must be an array'),
  body('remarks').optional().isString(),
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
  validateAcademicRecord,
  handleValidationErrors,
};
