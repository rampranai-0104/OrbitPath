const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getMyAcademicRecords,
    getMyAcademicRecordById,
    createAcademicRecord,
    updateAcademicRecord
} = require('../controllers/academicController');

const {
    validateAcademicRecord,
    handleValidationErrors
} = require('../validators/academicValidator');

const route = express.Router();

route.get("/me", authMiddleware, getMyAcademicRecords);
route.get("/me/:id", authMiddleware, getMyAcademicRecordById);
route.post("/", authMiddleware, validateAcademicRecord, handleValidationErrors, createAcademicRecord);
route.put("/:id", authMiddleware, validateAcademicRecord, handleValidationErrors, updateAcademicRecord);

module.exports = route;
