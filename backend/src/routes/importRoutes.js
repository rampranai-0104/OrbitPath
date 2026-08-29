const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { singleUpload } = require('../middleware/uploadMiddleware');
const { importStudents } = require('../controllers/importController');

const route = express.Router();

route.post("/students", authMiddleware, singleUpload('file'), importStudents);
route.post("/upload", authMiddleware, singleUpload('file'), importStudents);

module.exports = route;
