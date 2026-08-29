const Student = require("../models/Student");
const StudentProgress = require("../models/StudentProgress");

const getMyProfile = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        }).populate("learningCenter", "name location");

        if (!student) {
            return res.status(404).json({
                message: "Student profile not found"
            });
        }

        res.status(200).json(student);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateMyProfile = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOneAndUpdate(
            { $or: [{ user: userId }, { userId: userId }] },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student profile not found"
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


const getMyStudentData = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        }).populate("learningCenter", "name location");

        if (!student) {
            return res.status(404).json({
                message: "Student profile not found"
            });
        }

        const progress = await StudentProgress.findOne({ student: student._id });

        res.status(200).json({
            profile: student,
            progress: progress || {}
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile,
    getMyStudentData
};
