const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getNotifications,
    getNotificationById,
    markNotificationRead,
    deleteNotificationById
} = require('../controllers/notificationController');

const route = express.Router();

route.get("/", authMiddleware, getNotifications);
route.get("/:id", authMiddleware, getNotificationById);
route.put("/:id/read", authMiddleware, markNotificationRead);
route.put("/:id", authMiddleware, markNotificationRead);
route.delete("/:id", authMiddleware, deleteNotificationById);

module.exports = route;
