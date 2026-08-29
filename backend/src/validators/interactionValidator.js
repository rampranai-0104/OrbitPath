const { body } = require('express-validator');

const createInteractionValidator = [
    body('student')
        .isMongoId()
        .withMessage('Valid student ID is required'),
    body('type')
        .isIn(['COUNSELLING', 'ACADEMIC', 'CAREER', 'PERSONAL', 'FOLLOW_UP', 'OTHER'])
        .withMessage('Invalid interaction type'),
    body('date')
        .isISO8601()
        .withMessage('Valid date is required'),
    body('notes')
        .notEmpty()
        .withMessage('Interaction notes are required')
];

module.exports = { createInteractionValidator };
