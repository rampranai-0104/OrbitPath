const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createSupportRequest,
    getMySupportRequests,
    getMySupportRequestById
} = require('../controllers/supportRequestController');

const {
    validateSupportRequest,
    handleValidationErrors
} = require('../validators/supportValidator');

const route = express.Router();

route.post("/", authMiddleware, validateSupportRequest, handleValidationErrors, createSupportRequest);
route.post("/add", authMiddleware, validateSupportRequest, handleValidationErrors, createSupportRequest);
route.get("/me", authMiddleware, getMySupportRequests);
route.get("/me/:id", authMiddleware, getMySupportRequestById);

module.exports = route;
