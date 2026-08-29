const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');
const { validateAcademicRecord, handleValidationErrors } = require('../validators/academicValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 */

/**
 * Get authenticated student's academic records
 * GET /api/academics/me
 */
router.get('/me', academicController.getMyAcademicRecords);

/**
 * Get specific academic record by ID
 * GET /api/academics/me/:id
 */
router.get('/me/:id', academicController.getMyAcademicRecordById);

/**
 * Create academic record (student self-submission)
 * POST /api/academics
 */
router.post('/', validateAcademicRecord, handleValidationErrors, academicController.createAcademicRecord);

/**
 * Update academic record
 * PUT /api/academics/:id
 */
router.put('/:id', validateAcademicRecord, handleValidationErrors, academicController.updateAcademicRecord);

module.exports = router;
