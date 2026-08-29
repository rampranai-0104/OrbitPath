const Student = require('../models/Student');
const Alert = require('../models/Alert');
const { calculateRisk } = require('../utils/riskCalculator');

const evaluateStudentRisk = async (studentId, coordinatorId) => {
    const student = await Student.findById(studentId);
    if (!student) throw new Error('Student not found');

    const { score, level } = calculateRisk({
        attendance: student.attendancePercentage,
        academicPercentage: student.performanceScore
    });

    student.riskScore = score;
    student.riskLevel = level;
    await student.save();

    if (level === 'HIGH' || level === 'CRITICAL') {
        await Alert.create({
            coordinator: coordinatorId || student.assignedCoordinator,
            student: student._id,
            type: 'risk_alert',
            title: `High Dropout Risk Alert: ${student.firstName} ${student.lastName}`,
            message: `Student ${student.firstName} (${student.rollNo}) has entered ${level} risk status with risk score ${score}. Immediate intervention required.`,
            severity: level === 'CRITICAL' ? 'high' : 'medium'
        });
    }

    return { riskScore: score, riskLevel: level };
};

module.exports = {
    evaluateStudentRisk
};
