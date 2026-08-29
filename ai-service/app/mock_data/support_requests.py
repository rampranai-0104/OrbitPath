MOCK_SUPPORT_REQUESTS = [
    {
        "id": "req_001",
        "student_id": "student_002",
        "student_name": "Bob Smith",
        "topic": "Struggling with SQL Joins",
        "status": "open",
        "risk_level": "medium",
        "created_at": "2026-08-28T10:00:00Z"
    },
    {
        "id": "req_002",
        "student_id": "student_001",
        "student_name": "Alice Johnson",
        "topic": "Career advice for frontend",
        "status": "closed",
        "risk_level": "low",
        "created_at": "2026-08-25T14:30:00Z"
    }
]

MOCK_AT_RISK_STUDENTS = [
    {
        "student_id": "student_002",
        "name": "Bob Smith",
        "risk_level": "medium",
        "reason": "Falling behind in active courses and requested SQL support."
    }
]

MOCK_COHORT_SUMMARY = {
    "total_students": 50,
    "average_completion": 55,
    "at_risk_count": 5,
    "top_performing_courses": ["CS101", "CS301"]
}
