const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createInteraction,
    getInteractions,
    getInteractionById,
    updateInteractionById,
    deleteInteractionById
} = require('../controllers/interactionController');
const { createInteractionValidator } = require('../validators/interactionValidator');
const { validateResult } = require('../middleware/validationMiddleware');

const route = express.Router();

route.post("/add", authMiddleware, createInteractionValidator, validateResult, createInteraction);
route.post("/", authMiddleware, createInteractionValidator, validateResult, createInteraction);
route.get("/", authMiddleware, getInteractions);
route.get("/:id", authMiddleware, getInteractionById);
route.put("/:id", authMiddleware, updateInteractionById);
route.delete("/:id", authMiddleware, deleteInteractionById);

module.exports = route;
