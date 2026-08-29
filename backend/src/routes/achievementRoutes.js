const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getMyAchievements,
    createAchievement,
    updateAchievement,
    deleteAchievement
} = require('../controllers/achievementController');

const {
    validateAchievement,
    handleValidationErrors
} = require('../validators/achievementValidator');

const route = express.Router();

route.get("/me", authMiddleware, getMyAchievements);
route.post("/", authMiddleware, validateAchievement, handleValidationErrors, createAchievement);
route.put("/:id", authMiddleware, validateAchievement, handleValidationErrors, updateAchievement);
route.delete("/:id", authMiddleware, deleteAchievement);

module.exports = route;
