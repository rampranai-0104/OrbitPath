const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getDashboardStats } = require('../controllers/dashboardController');

const route = express.Router();

route.get("/stats", authMiddleware, getDashboardStats);
route.get("/", authMiddleware, getDashboardStats);

module.exports = route;
