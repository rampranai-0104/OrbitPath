const express = require('express');
const router = express.Router();
const careerController = require('../controllers/careerController');
const { validateCareerGoal, handleValidationErrors } = require('../validators/careerValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 */

/**
 * Get authenticated student's career goals
 * GET /api/career-goals/me
 */
router.get('/me', careerController.getMyCareerGoals);

/**
 * Create career goal
 * POST /api/career-goals
 */
router.post('/', validateCareerGoal, handleValidationErrors, careerController.createCareerGoal);

/**
 * Update career goal
 * PUT /api/career-goals/:id
 */
router.put('/:id', validateCareerGoal, handleValidationErrors, careerController.updateCareerGoal);

/**
 * Delete career goal
 * DELETE /api/career-goals/:id
 */
router.delete('/:id', careerController.deleteCareerGoal);

module.exports = router;
