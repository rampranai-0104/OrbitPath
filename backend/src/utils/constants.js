module.exports = {
    ROLES: {
        COORDINATOR: 'coordinator',
        STUDENT: 'student'
    },
    RISK_LEVELS: {
        LOW: 'LOW',
        MEDIUM: 'MEDIUM',
        HIGH: 'HIGH',
        CRITICAL: 'CRITICAL'
    },
    INTERACTION_TYPES: ['COUNSELLING', 'ACADEMIC', 'CAREER', 'PERSONAL', 'FOLLOW_UP', 'OTHER'],
    PRIORITY_LEVELS: ['low', 'medium', 'high'],
    SUPPORT_STATUS: ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    FOLLOWUP_STATUS: ['PENDING', 'COMPLETED', 'MISSED', 'CANCELLED'],
    ACTION_STATUS: ['TODO', 'IN_PROGRESS', 'COMPLETED'],
    ALERT_TYPES: ['risk_alert', 'followup_overdue', 'performance_drop', 'inactivity', 'support_plan_attention']
};
