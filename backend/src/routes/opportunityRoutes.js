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

// Publicly viewable opportunities
route.get("/", getOpportunities);
route.get("/:id", getOpportunityById);

// Coordinator only operations (Protected by authMiddleware)
route.post("/add", authMiddleware, createOpportunity);
route.post("/", authMiddleware, createOpportunity);
route.put("/:id", authMiddleware, updateOpportunityById);
route.delete("/:id", authMiddleware, deleteOpportunityById);

module.exports = route;
