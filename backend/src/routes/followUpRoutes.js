const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    createFollowUp,
    getFollowUps,
    getFollowUpById,
    updateFollowUpById,
    deleteFollowUpById
} = require('../controllers/followUpController');

const route = express.Router();

route.post("/add", authMiddleware, createFollowUp);
route.post("/", authMiddleware, createFollowUp);
route.get("/", authMiddleware, getFollowUps);
route.get("/:id", authMiddleware, getFollowUpById);
route.put("/:id", authMiddleware, updateFollowUpById);
route.delete("/:id", authMiddleware, deleteFollowUpById);

module.exports = route;
