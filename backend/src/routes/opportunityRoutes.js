const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createOpportunity,
    getOpportunities,
    getOpportunityById,
    updateOpportunityById,
    deleteOpportunityById
} = require('../controllers/opportunityController');

const route = express.Router();

route.post("/add", authMiddleware, createOpportunity);
route.post("/", authMiddleware, createOpportunity);
route.get("/", authMiddleware, getOpportunities);
route.get("/:id", authMiddleware, getOpportunityById);
route.put("/:id", authMiddleware, updateOpportunityById);
route.delete("/:id", authMiddleware, deleteOpportunityById);

module.exports = route;
