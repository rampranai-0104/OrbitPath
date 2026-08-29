const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const { validateAchievement, handleValidationErrors } = require('../validators/achievementValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 */

/**
 * Get authenticated student's achievements
 * GET /api/achievements/me
 */
router.get('/me', achievementController.getMyAchievements);

/**
 * Create achievement
 * POST /api/achievements
 */
router.post('/', validateAchievement, handleValidationErrors, achievementController.createAchievement);

/**
 * Update achievement
 * PUT /api/achievements/:id
 */
router.put('/:id', validateAchievement, handleValidationErrors, achievementController.updateAchievement);

/**
 * Delete achievement
 * DELETE /api/achievements/:id
 */
router.delete('/:id', achievementController.deleteAchievement);

module.exports = router;
