const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getStudentPerformance, getCenterOverview } = require('../controllers/performanceController');

const route = express.Router();

route.get("/student/:studentId", authMiddleware, getStudentPerformance);
route.get("/center/:centerId", authMiddleware, getCenterOverview);

module.exports = route;
