const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createActionItem,
    getActionItems,
    getActionItemById,
    updateActionItemById,
    deleteActionItemById
} = require('../controllers/actionItemController');

const route = express.Router();

route.post("/add", authMiddleware, createActionItem);
route.post("/", authMiddleware, createActionItem);
route.get("/", authMiddleware, getActionItems);
route.get("/:id", authMiddleware, getActionItemById);
route.put("/:id", authMiddleware, updateActionItemById);
route.delete("/:id", authMiddleware, deleteActionItemById);

module.exports = route;
