const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getAvailableSkills,
    getMySkills,
    addMySkill,
    updateMySkill,
    removeMySkill
} = require('../controllers/skillController');

const {
    validateStudentSkillAssignment,
    validateStudentSkillUpdate,
    handleValidationErrors
} = require('../validators/skillValidator');

const route = express.Router();

route.get("/", getAvailableSkills);
route.get("/me", authMiddleware, getMySkills);
route.post("/me", authMiddleware, validateStudentSkillAssignment, handleValidationErrors, addMySkill);
route.put("/me/:id", authMiddleware, validateStudentSkillUpdate, handleValidationErrors, updateMySkill);
route.delete("/me/:id", authMiddleware, removeMySkill);

module.exports = route;
