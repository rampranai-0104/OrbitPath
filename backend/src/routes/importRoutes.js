const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { singleUpload } = require('../middleware/uploadMiddleware');
const { importStudents } = require('../controllers/importController');

const route = express.Router();

// Bulk onboarding endpoint (Coordinator only)
route.post("/students", authMiddleware, authorizeRoles('coordinator'), singleUpload('file'), importStudents);
route.post("/import/students", authMiddleware, authorizeRoles('coordinator'), singleUpload('file'), importStudents);
route.post("/upload", authMiddleware, authorizeRoles('coordinator'), singleUpload('file'), importStudents);

module.exports = route;
