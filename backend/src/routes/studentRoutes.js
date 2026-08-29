const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getMyProfile,
    updateMyProfile,
    getMyStudentData
} = require('../controllers/studentController');

const {
    validateStudentUpdate,
    handleValidationErrors
} = require('../validators/studentValidator');

const route = express.Router();

route.get("/me", authMiddleware, getMyProfile);
route.put("/me", authMiddleware, validateStudentUpdate, handleValidationErrors, updateMyProfile);
route.get("/me/data", authMiddleware, getMyStudentData);

module.exports = route;
