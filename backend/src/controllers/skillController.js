const Skill = require("../models/Skill");
const StudentSkill = require("../models/StudentSkill");
const Student = require("../models/Student");

const getAvailableSkills = async (req, res) => {
    try {
        const skills = await Skill.find({ isActive: true }).sort({ name: 1 });

        res.status(200).json(skills);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMySkills = async (req, res) => {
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

        const studentSkills = await StudentSkill
            .find({ student: student._id })
            .populate("skill", "name category description")
            .sort({ createdAt: -1 });

        res.status(200).json(studentSkills);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const addMySkill = async (req, res) => {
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

        const { skillId, level, score, evidence } = req.body;

        const newStudentSkill = new StudentSkill({
            student: student._id,
            skill: skillId,
            level: level || "BEGINNER",
            score: score || 0,
            evidence: evidence || ""
        });

        await newStudentSkill.save();

        res.status(201).json({
            message: "Successfully added skill"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateMySkill = async (req, res) => {
    try {
        const studentSkill = await StudentSkill.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!studentSkill) {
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


const removeMySkill = async (req, res) => {
    try {
        const studentSkill = await StudentSkill.findByIdAndDelete(req.params.id);

        if (!studentSkill) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Skill removed successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getAvailableSkills,
    getMySkills,
    addMySkill,
    updateMySkill,
    removeMySkill
};
