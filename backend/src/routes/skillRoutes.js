const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');
const {
  validateSkillCreate,
  validateStudentSkillAssignment,
  validateStudentSkillUpdate,
  handleValidationErrors,
} = require('../validators/skillValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 *
 * NOTE: Skill creation (POST /api/skills) requires COORDINATOR or ADMIN role
 * and should not be accessible to students directly.
 */

/**
 * Get all available skills
 * GET /api/skills
 * No authentication required for fetching skill catalog
 */
router.get('/', skillController.getAvailableSkills);

/**
 * Get authenticated student's skills
 * GET /api/skills/me
 */
router.get('/me', skillController.getMySkills);

/**
 * Add skill to student's profile
 * POST /api/skills/me
 */
router.post(
  '/me',
  validateStudentSkillAssignment,
  handleValidationErrors,
  skillController.addMySkill
);

/**
 * Update student's skill
 * PUT /api/skills/me/:id
 * id is StudentSkill ID
 */
router.put(
  '/me/:id',
  validateStudentSkillUpdate,
  handleValidationErrors,
  skillController.updateMySkill
);

/**
 * Remove skill from student's profile
 * DELETE /api/skills/me/:id
 * id is StudentSkill ID
 */
router.delete('/me/:id', skillController.removeMySkill);

module.exports = router;
