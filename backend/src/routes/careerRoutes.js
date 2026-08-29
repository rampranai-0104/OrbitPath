const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getMyCareerGoals,
    createCareerGoal,
    updateCareerGoal,
    deleteCareerGoal
} = require('../controllers/careerController');

const {
    validateCareerGoal,
    handleValidationErrors
} = require('../validators/careerValidator');

const route = express.Router();

route.get("/me", authMiddleware, getMyCareerGoals);
route.post("/", authMiddleware, validateCareerGoal, handleValidationErrors, createCareerGoal);
route.put("/:id", authMiddleware, validateCareerGoal, handleValidationErrors, updateCareerGoal);
route.delete("/:id", authMiddleware, deleteCareerGoal);

module.exports = route;
