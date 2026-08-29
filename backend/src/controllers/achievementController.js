const Achievement = require("../models/Achievement");
const Student = require("../models/Student");

const createAchievement = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        });

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const {
            title,
            description,
            category,
            date,
            organization,
            certificateUrl
        } = req.body;

        const newAchievement = new Achievement({
            student: student._id,
            title,
            description,
            category,
            date,
            organization,
            certificateUrl
        });

        await newAchievement.save();

        res.status(201).json({
            message: "Successfully saved the achievement"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMyAchievements = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        });

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const achievements = await Achievement
            .find({ student: student._id })
            .sort({ date: -1 });

        res.status(200).json(achievements);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateAchievement = async (req, res) => {
    try {
        const achievement = await Achievement.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!achievement) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Updated successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const deleteAchievement = async (req, res) => {
    try {
        const achievement = await Achievement.findByIdAndDelete(req.params.id);

        if (!achievement) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Achievement deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createAchievement,
    getMyAchievements,
    updateAchievement,
    deleteAchievement
};
