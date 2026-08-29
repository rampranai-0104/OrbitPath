const express = require('express');
const router = express.Router();
const supportRequestController = require('../controllers/supportRequestController');
const {
  validateSupportRequest,
  validateSupportRequestUpdate,
  handleValidationErrors,
} = require('../validators/supportValidator');

/**
 * NOTE: These routes require authentication and STUDENT role.
 * TODO: Apply authMiddleware and roleMiddleware once implemented by team
 * Pattern: router.get('/route', authMiddleware, roleMiddleware(['STUDENT']), controller)
 *
 * NOTE: Support request status updates (PUT /api/support-requests/:id) should be restricted
 * to COORDINATOR or ADMIN role in a separate coordinator routes file.
 */

/**
 * Create support request
 * POST /api/support-requests
 */
router.post('/', validateSupportRequest, handleValidationErrors, supportRequestController.createSupportRequest);

/**
 * Get authenticated student's support requests
 * GET /api/support-requests/me
 * Query params: ?status=OPEN&category=ACADEMIC
 */
router.get('/me', supportRequestController.getMySupportRequests);

/**
 * Get specific support request by ID
 * GET /api/support-requests/me/:id
 */
router.get('/me/:id', supportRequestController.getMySupportRequestById);

module.exports = router;
