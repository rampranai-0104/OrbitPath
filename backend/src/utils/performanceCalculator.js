/**
 * Calculates student performance score (0 - 100)
 * based on academic average, attendance percentage, and interaction activity.
 */
const calculatePerformance = (academicRecords = [], attendance = 100, interactionsCount = 0) => {
    let academicScore = 0;
    if (academicRecords.length > 0) {
        const totalPercentage = academicRecords.reduce((sum, rec) => sum + (rec.percentage || rec.gpa * 10 || 0), 0);
        academicScore = totalPercentage / academicRecords.length;
    } else {
        academicScore = 75; // Default baseline if no academic records recorded yet
    }

    const attendanceScore = Math.min(100, Math.max(0, attendance));
    const engagementBonus = Math.min(10, interactionsCount * 2);

    const weightedScore = (academicScore * 0.6) + (attendanceScore * 0.3) + engagementBonus;
    return Math.round(Math.min(100, Math.max(0, weightedScore)));
};

module.exports = {
    calculatePerformance
};
