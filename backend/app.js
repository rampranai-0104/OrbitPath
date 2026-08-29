const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

// Ensure all Mongoose models are registered
require('./src/models');

const authRoutes = require('./src/routes/authRoutes');
const coordinatorRoutes = require('./src/routes/coordinatorRoutes');
const importRoutes = require('./src/routes/importRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const interactionRoutes = require('./src/routes/interactionRoutes');
const supportPlanRoutes = require('./src/routes/supportPlanRoutes');
const followUpRoutes = require('./src/routes/followUpRoutes');
const alertRoutes = require('./src/routes/alertRoutes');
const performanceRoutes = require('./src/routes/performanceRoutes');
const actionItemRoutes = require('./src/routes/actionItemRoutes');
const opportunityRoutes = require('./src/routes/opportunityRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const academicRoutes = require('./src/routes/academicRoutes');
const achievementRoutes = require('./src/routes/achievementRoutes');
const careerRoutes = require('./src/routes/careerRoutes');
const skillRoutes = require('./src/routes/skillRoutes');
const supportRequestRoutes = require('./src/routes/supportRequestRoutes');

const errorHandler = require('./src/middleware/errorMiddleware');

const app = express();

// Middleware
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Uploads Folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const { renderSetPasswordPage } = require('./src/views/setPasswordPage');
app.get('/set-password', (req, res) => {
    res.send(renderSetPasswordPage(req.query.token || ''));
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/coordinator', coordinatorRoutes);
app.use('/api/coordinators', importRoutes);
app.use('/api/coordinators/import', importRoutes);
app.use('/api/import', importRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/support-plans', supportPlanRoutes);
app.use('/api/followups', followUpRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/action-items', actionItemRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/academics', academicRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/career-goals', careerRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/support-requests', supportRequestRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'OrbitPath Coordinator API Running' });
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
