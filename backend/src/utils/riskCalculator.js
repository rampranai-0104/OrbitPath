const { RISK_LEVELS } = require('./constants');

/**
 * Calculates student risk score (0 - 100) and risk level.
 * High risk score means high probability of dropout / academic struggle.
 */
const calculateRisk = ({ attendance = 100, academicPercentage = 75, daysSinceLastInteraction = 0, openSupportPlansCount = 0 }) => {
    let riskScore = 0;

    // Attendance risk (up to 40 points)
    if (attendance < 60) riskScore += 40;
    else if (attendance < 75) riskScore += 25;
    else if (attendance < 85) riskScore += 10;

    // Academic performance risk (up to 40 points)
    if (academicPercentage < 40) riskScore += 40;
    else if (academicPercentage < 55) riskScore += 25;
    else if (academicPercentage < 70) riskScore += 10;

    // Interaction latency risk (up to 10 points)
    if (daysSinceLastInteraction > 30) riskScore += 10;
    else if (daysSinceLastInteraction > 14) riskScore += 5;

    // Open support plans risk (up to 10 points)
    if (openSupportPlansCount > 2) riskScore += 10;
    else if (openSupportPlansCount > 0) riskScore += 5;

    let riskLevel = RISK_LEVELS.LOW;
    if (riskScore >= 70) riskLevel = RISK_LEVELS.CRITICAL;
    else if (riskScore >= 50) riskLevel = RISK_LEVELS.HIGH;
    else if (riskScore >= 25) riskLevel = RISK_LEVELS.MEDIUM;

    return {
        score: riskScore,
        level: riskLevel
    };
};

module.exports = {
    calculateRisk
};
