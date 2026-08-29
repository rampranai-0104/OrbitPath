const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getProfile,
    getAssignedStudents,
    getStudentById
} = require('../controllers/coordinatorController');

const route = express.Router();

route.get("/profile", authMiddleware, getProfile);
route.get("/students", authMiddleware, getAssignedStudents);
route.get("/students/:id", authMiddleware, getStudentById);

module.exports = route;
