const generateInterventionSuggestions = async (student) => {
    const suggestions = [];

    if (student.attendancePercentage < 75) {
        suggestions.push({
            title: 'Attendance Recovery Plan',
            action: 'Schedule 1-on-1 counseling session with parents to address attendance gap.',
            priority: 'high'
        });
    }

    if (student.performanceScore < 60) {
        suggestions.push({
            title: 'Academic Tutoring Support',
            action: 'Assign peer mentor or remedial math/science classes.',
            priority: 'high'
        });
    }

    if (student.riskLevel === 'CRITICAL' || student.riskLevel === 'HIGH') {
        suggestions.push({
            title: 'Comprehensive Support Plan',
            action: 'Create weekly follow-up goal and financial assistance / scholarship check.',
            priority: 'high'
        });
    }

    if (suggestions.length === 0) {
        suggestions.push({
            title: 'Career Guidance & Skill Building',
            action: 'Recommend advanced workshops or scholarship opportunities.',
            priority: 'low'
        });
    }

    return suggestions;
};

module.exports = {
    generateInterventionSuggestions
};
