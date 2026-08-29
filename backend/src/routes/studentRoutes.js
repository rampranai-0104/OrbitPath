const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { validateStudentUpdate, handleValidationErrors } = require('../validators/studentValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 */

/**
 * Get authenticated student's profile
 * GET /api/students/me
 */
router.get('/me', studentController.getMyProfile);

/**
 * Update authenticated student's profile
 * PUT /api/students/me
 */
router.put('/me', validateStudentUpdate, handleValidationErrors, studentController.updateMyProfile);

/**
 * Get authenticated student's full data (profile + progress)
 * GET /api/students/me/data
 */
router.get('/me/data', studentController.getMyStudentData);

module.exports = router;
