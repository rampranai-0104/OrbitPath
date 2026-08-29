const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getStudentPerformance, getCenterOverview } = require('../controllers/performanceController');

const route = express.Router();

// Student performance analysis (requires auth)
route.get("/student/:studentId", authMiddleware, getStudentPerformance);

// General learning center overview (public aggregate stats)
route.get("/center/:centerId", getCenterOverview);

module.exports = route;
