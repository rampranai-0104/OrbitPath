const { body, validationResult } = require('express-validator');

// Validation rules for student profile
const validateStudentUpdate = [
  body('dateOfBirth').optional().isISO8601().toDate().withMessage('Invalid date format'),
  body('gender')
    .optional()
    .isIn(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'])
    .withMessage('Invalid gender value'),
  body('phone')
    .optional()
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage('Invalid phone number format'),
  body('address').optional().isString().trim(),
  body('state').optional().isString().trim(),
  body('learningCenter').optional().isString().trim(),
  body('programme')
    .optional()
    .isIn(['SETHU', 'STAMBHA'])
    .withMessage('Programme must be SETHU or STAMBHA'),
  body('educationLevel')
    .optional()
    .isIn([
      'MIDDLE_SCHOOL',
      'HIGH_SCHOOL',
      'INTERMEDIATE',
      'DIPLOMA',
      'BACHELORS',
      'MASTERS',
      'OTHER',
    ])
    .withMessage('Invalid education level'),
  body('currentClass').optional().isString().trim(),
  body('institution').optional().isString().trim(),
  body('interests').optional().isArray().withMessage('Interests must be an array'),
  body('strengths').optional().isArray().withMessage('Strengths must be an array'),
  body('challenges').optional().isArray().withMessage('Challenges must be an array'),
  body('aspirations').optional().isString().trim(),
];

// Validation rules for student creation
const validateStudentCreate = [
  body('userId').notEmpty().isMongoId().withMessage('Valid userId is required'),
  body('studentId').notEmpty().isString().withMessage('studentId is required'),
  body('programme')
    .notEmpty()
    .isIn(['SETHU', 'STAMBHA'])
    .withMessage('Programme must be SETHU or STAMBHA'),
  ...validateStudentUpdate.slice(0, -1), // Include all optional validations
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
  validateStudentUpdate,
  validateStudentCreate,
  handleValidationErrors,
};
