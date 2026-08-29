const CareerGoal = require("../models/CareerGoal");
const Student = require("../models/Student");

const createCareerGoal = async (req, res) => {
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
            targetCareer,
            targetField,
            targetDegree,
            targetCollege,
            graduationYear,
            motivation,
            requiredSkills,
            status
        } = req.body;

        const newCareerGoal = new CareerGoal({
            student: student._id,
            targetCareer,
            targetField,
            targetDegree,
            targetCollege,
            graduationYear,
            motivation,
            requiredSkills,
            status
        });

        await newCareerGoal.save();

        res.status(201).json({
            message: "Successfully saved the career goal"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMyCareerGoals = async (req, res) => {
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

        const goals = await CareerGoal
            .find({ student: student._id })
            .populate("requiredSkills", "name category")
            .sort({ createdAt: -1 });

        res.status(200).json(goals);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateCareerGoal = async (req, res) => {
    try {
        const goal = await CareerGoal.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!goal) {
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


const deleteCareerGoal = async (req, res) => {
    try {
        const goal = await CareerGoal.findByIdAndDelete(req.params.id);

        if (!goal) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Career goal deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createCareerGoal,
    getMyCareerGoals,
    updateCareerGoal,
    deleteCareerGoal
};
