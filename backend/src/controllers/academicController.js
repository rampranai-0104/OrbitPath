const AcademicRecord = require("../models/AcademicRecord");
const Student = require("../models/Student");

const createAcademicRecord = async (req, res) => {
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
            term,
            academicYear,
            subjects,
            totalMarks,
            maxTotalMarks,
            percentage,
            gpa,
            attendance,
            remarks
        } = req.body;

        const newRecord = new AcademicRecord({
            student: student._id,
            term,
            academicYear,
            subjects,
            totalMarks,
            maxTotalMarks,
            percentage,
            gpa,
            attendance,
            remarks
        });

        await newRecord.save();

        res.status(201).json({
            message: "Successfully saved the academic record"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMyAcademicRecords = async (req, res) => {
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

        const records = await AcademicRecord
            .find({ student: student._id })
            .sort({ academicYear: -1 });

        res.status(200).json(records);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMyAcademicRecordById = async (req, res) => {
    try {
        const record = await AcademicRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(record);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateAcademicRecord = async (req, res) => {
    try {
        const record = await AcademicRecord.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!record) {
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


module.exports = {
    createAcademicRecord,
    getMyAcademicRecords,
    getMyAcademicRecordById,
    updateAcademicRecord
};
