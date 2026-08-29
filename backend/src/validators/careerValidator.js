const { body, validationResult } = require('express-validator');

// Validation rules for career goal creation/update
const validateCareerGoal = [
  body('targetCareer')
    .notEmpty()
    .isString()
    .trim()
    .withMessage('Target career is required'),
  body('targetField').optional().isString().trim(),
  body('targetDegree').optional().isString().trim(),
  body('targetCollege').optional().isString().trim(),
  body('graduationYear')
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage('Graduation year must be valid'),
  body('motivation').optional().isString().trim(),
  body('requiredSkills')
    .optional()
    .isArray()
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.every((id) => /^[0-9a-fA-F]{24}$/.test(id));
      }
      return true;
    })
    .withMessage('Required skills must be valid MongoDB IDs'),
  body('status')
    .optional()
    .isIn(['PLANNING', 'IN_PROGRESS', 'ACHIEVED', 'PAUSED'])
    .withMessage('Invalid status'),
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
  validateCareerGoal,
  handleValidationErrors,
};
