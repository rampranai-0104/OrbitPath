const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user || !req.user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User account is inactive or no longer exists'
            });
        }

        if (req.user.role !== 'coordinator') {
            return res.status(403).json({
                success: false,
                message: `User role '${req.user.role}' is not authorized to access coordinator routes`
            });
        }

        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, token failed'
        });
    }
};

authMiddleware.protect = authMiddleware;
authMiddleware.authMiddleware = authMiddleware;

module.exports = authMiddleware;
