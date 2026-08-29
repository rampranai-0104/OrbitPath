const Coordinator = require("../models/Coordinator");
const Student = require("../models/Student");

const getProfile = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id })
            .populate("learningCenter")
            .populate("assignedStudents");

        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        res.status(200).json(coordinator);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getAssignedStudents = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            riskLevel,
            grade,
            section,
            status,
            minAttendance,
            maxAttendance,
            minMarks,
            maxMarks,
            search,
            sortBy
        } = req.query;

        const filter = {
            assignedCoordinator: coordinator._id
        };

        // Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)
        if (riskLevel) {
            filter.riskLevel = riskLevel.toUpperCase();
        }

        // Filter by grade or section
        if (grade) {
            filter.grade = grade;
        }
        if (section) {
            filter.section = section;
        }

        // Filter by student status
        if (status) {
            filter.status = status.toUpperCase();
        }

        // Filter by attendance percentage range
        if (minAttendance !== undefined || maxAttendance !== undefined) {
            filter.attendancePercentage = {};
            if (minAttendance !== undefined) {
                filter.attendancePercentage.$gte = Number(minAttendance);
            }
            if (maxAttendance !== undefined) {
                filter.attendancePercentage.$lte = Number(maxAttendance);
            }
        }

        // Filter by performance / marks score range
        if (minMarks !== undefined || maxMarks !== undefined) {
            filter.performanceScore = {};
            if (minMarks !== undefined) {
                filter.performanceScore.$gte = Number(minMarks);
            }
            if (maxMarks !== undefined) {
                filter.performanceScore.$lte = Number(maxMarks);
            }
        }

        // Search by name or roll number
        if (search) {
            const searchRegex = new RegExp(search, "i");
            filter.$or = [
                { firstName: searchRegex },
                { lastName: searchRegex },
                { rollNo: searchRegex }
            ];
        }

        // Sort option
        let sortOption = { createdAt: -1 };
        if (sortBy === "attendanceAsc") sortOption = { attendancePercentage: 1 };
        if (sortBy === "attendanceDesc") sortOption = { attendancePercentage: -1 };
        if (sortBy === "marksAsc") sortOption = { performanceScore: 1 };
        if (sortBy === "marksDesc") sortOption = { performanceScore: -1 };
        if (sortBy === "riskDesc") sortOption = { riskScore: -1 };

        const students = await Student
            .find(filter)
            .populate("learningCenter", "name location")
            .sort(sortOption);

        res.status(200).json(students);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
            .populate("learningCenter")
            .populate("assignedCoordinator", "firstName lastName email phone");

        if (!student) {
            return res.status(404).json({
                message: "Id not found"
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


module.exports = {
    getProfile,
    getAssignedStudents,
    getStudentById
};
