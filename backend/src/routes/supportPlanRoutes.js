const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createSupportPlan,
    getSupportPlans,
    getSupportPlanById,
    updateSupportPlanById,
    deleteSupportPlanById
} = require('../controllers/supportPlanController');

const route = express.Router();

route.post("/add", authMiddleware, createSupportPlan);
route.post("/", authMiddleware, createSupportPlan);
route.get("/", authMiddleware, getSupportPlans);
route.get("/:id", authMiddleware, getSupportPlanById);
route.put("/:id", authMiddleware, updateSupportPlanById);
route.delete("/:id", authMiddleware, deleteSupportPlanById);

module.exports = route;
