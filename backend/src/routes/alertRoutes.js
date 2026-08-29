const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
    getAlerts,
    getAlertById,
    markAlertRead,
    deleteAlertById
} = require('../controllers/alertController');

const route = express.Router();

route.get("/", authMiddleware, getAlerts);
route.get("/:id", authMiddleware, getAlertById);
route.put("/:id/read", authMiddleware, markAlertRead);
route.put("/:id", authMiddleware, markAlertRead);
route.delete("/:id", authMiddleware, deleteAlertById);

module.exports = route;
