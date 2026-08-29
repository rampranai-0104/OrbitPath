const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');

const getStudentPerformanceDetails = async (studentId) => {
    const student = await Student.findById(studentId).populate('learningCenter');
    if (!student) {
        throw new Error('Student not found');
    }

    const academicRecords = await AcademicRecord.find({ student: studentId }).sort({ createdAt: -1 });

    return {
        student: {
            id: student._id,
            name: `${student.firstName} ${student.lastName}`,
            rollNo: student.rollNo,
            grade: student.grade,
            section: student.section,
            attendancePercentage: student.attendancePercentage,
            performanceScore: student.performanceScore,
            riskLevel: student.riskLevel
        },
        academicRecords
    };
};

const getCenterPerformanceOverview = async (learningCenterId) => {
    const students = await Student.find({ learningCenter: learningCenterId });
    if (students.length === 0) {
        return {
            totalStudents: 0,
            averagePerformance: 0,
            averageAttendance: 0
        };
    }

    const totalPerf = students.reduce((sum, s) => sum + (s.performanceScore || 0), 0);
    const totalAtt = students.reduce((sum, s) => sum + (s.attendancePercentage || 0), 0);

    return {
        totalStudents: students.length,
        averagePerformance: Math.round(totalPerf / students.length),
        averageAttendance: Math.round(totalAtt / students.length)
    };
};

module.exports = {
    getStudentPerformanceDetails,
    getCenterPerformanceOverview
};
