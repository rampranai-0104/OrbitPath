const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { login, setPassword, getMe, logout } = require('../controllers/authController');
const { loginValidator } = require('../validators/authValidator');
const { validateResult } = require('../middleware/validationMiddleware');

const route = express.Router();

const { renderSetPasswordPage } = require('../views/setPasswordPage');

route.get("/set-password", (req, res) => {
    res.send(renderSetPasswordPage(req.query.token || ''));
});
route.post("/login", loginValidator, validateResult, login);
route.post("/set-password", setPassword);
route.post("/activate", setPassword);
route.get("/me", authMiddleware, getMe);
route.post("/logout", logout);

module.exports = route;
