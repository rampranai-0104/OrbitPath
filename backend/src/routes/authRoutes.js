const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { login, getMe, logout } = require('../controllers/authController');
const { loginValidator } = require('../validators/authValidator');
const { validateResult } = require('../middleware/validationMiddleware');

const route = express.Router();

route.post("/login", loginValidator, validateResult, login);
route.get("/me", authMiddleware, getMe);
route.post("/logout", authMiddleware, logout);

module.exports = route;
