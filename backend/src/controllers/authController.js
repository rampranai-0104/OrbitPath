const User = require("../models/User");
const Coordinator = require("../models/Coordinator");
const LearningCenter = require("../models/LearningCenter");
const generateToken = require("../utils/generateToken");
const { comparePassword } = require("../utils/passwordHasher");

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        if (user.role !== "coordinator") {
            return res.status(403).json({
                message: "Access restricted to coordinators"
            });
        }

        const coordinator = await Coordinator.findOne({ user: user._id }).populate("learningCenter");
        const token = generateToken(user._id, user.role);

        res.cookie("token", token, {
            httpOnly: true,
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });

        res.status(200).json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            },
            coordinator
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMe = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id }).populate("learningCenter");

        res.status(200).json({
            user: req.user,
            coordinator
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
    getMe,
    logout
};
