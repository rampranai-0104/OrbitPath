const User = require("../models/User");
const Coordinator = require("../models/Coordinator");
const Student = require("../models/Student");
const generateToken = require("../utils/generateToken");
const { comparePassword } = require("../utils/passwordHasher");
const { verifyActivationToken, activateUserAccount } = require("../services/activationService");

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email }).select("+password +accountStatus");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Reject pending unactivated accounts
        if (user.accountStatus === "pending" || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Account is pending activation. Please set your password using the link sent to your email."
            });
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const token = generateToken(user._id, user.role);

        res.cookie("token", token, {
            httpOnly: true,
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });

        // If Coordinator
        if (user.role === "coordinator") {
            const coordinator = await Coordinator.findOne({ user: user._id }).populate("learningCenter");
            return res.status(200).json({
                success: true,
                token,
                user: {
                    id: user._id,
                    email: user.email,
                    role: user.role
                },
                coordinator
            });
        }

        // If Student
        if (user.role === "student") {
            const student = await Student.findOne({
                $or: [{ user: user._id }, { userId: user._id }]
            }).populate("learningCenter", "name location");

            return res.status(200).json({
                success: true,
                token,
                user: {
                    id: user._id,
                    email: user.email,
                    role: user.role
                },
                student
            });
        }

        // Fallback for generic user
        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const setPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Activation token is required"
            });
        }

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        const user = await verifyActivationToken(token);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid, expired, or already used activation token"
            });
        }

        await activateUserAccount(user, newPassword);

        res.status(200).json({
            success: true,
            message: "Password set successfully. You can now log in."
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getMe = async (req, res) => {
    try {
        if (req.user.role === "coordinator") {
            const coordinator = await Coordinator.findOne({ user: req.user._id }).populate("learningCenter");
            return res.status(200).json({
                user: req.user,
                coordinator
            });
        }

        if (req.user.role === "student") {
            const student = await Student.findOne({
                $or: [{ user: req.user._id }, { userId: req.user._id }]
            }).populate("learningCenter", "name location");

            return res.status(200).json({
                user: req.user,
                student
            });
        }

        res.status(200).json({
            user: req.user
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const logout = async (req, res) => {
    try {
        res.cookie("token", "none", {
            expires: new Date(Date.now() + 10 * 1000),
            httpOnly: true
        });

        res.status(200).json({
            message: "User logged out successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    login,
    setPassword,
    getMe,
    logout
};
