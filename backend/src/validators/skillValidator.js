const { body, validationResult } = require('express-validator');

// Validation rules for skill creation (admin/coordinator only)
const validateSkillCreate = [
  body('name').notEmpty().isString().trim().withMessage('Skill name is required'),
  body('category')
    .notEmpty()
    .isIn([
      'COMMUNICATION',
      'TECHNICAL',
      'LEADERSHIP',
      'ACADEMIC',
      'PROFESSIONAL',
      'PERSONAL',
      'LANGUAGES',
      'OTHER',
    ])
    .withMessage('Invalid skill category'),
  body('description').optional().isString().trim(),
];

// Validation rules for student skill assignment
const validateStudentSkillAssignment = [
  body('skillId').notEmpty().isMongoId().withMessage('Valid skillId is required'),
  body('level')
    .notEmpty()
    .isIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'])
    .withMessage('Invalid skill level'),
  body('score')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Score must be between 0 and 100'),
  body('evidence').optional().isString().trim(),
];

// Validation rules for student skill update
const validateStudentSkillUpdate = [
  body('level')
    .optional()
    .isIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'])
    .withMessage('Invalid skill level'),
  body('score')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Score must be between 0 and 100'),
  body('evidence').optional().isString().trim(),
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
  validateSkillCreate,
  validateStudentSkillAssignment,
  validateStudentSkillUpdate,
  handleValidationErrors,
};
