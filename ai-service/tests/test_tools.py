import pytest
import json
import asyncio
from unittest.mock import patch
from app.services.auth_context_service import AuthContext
from app.tools.student_tools import get_student_tools
from app.tools.coordinator_tools import get_coordinator_tools
from app.services.backend_client import backend_client, UnauthorizedError, NotFoundError, BackendError

# -----------------------------------------------------------------------------
# 1. Student Accessing Own Data
# -----------------------------------------------------------------------------

def test_student_can_retrieve_own_profile():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_profile = next(t for t in tools if t.name == "get_my_profile")
    result = get_profile.func()
    assert "Alice Johnson" in result
    assert "React Native" in result

def test_student_can_retrieve_own_marks():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_marks = next(t for t in tools if t.name == "get_my_marks")
    result = get_marks.func()
    assert "CS101" in result
    assert "85" in result

def test_student_can_retrieve_own_skills():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_skills = next(t for t in tools if t.name == "get_my_skills")
    result = get_skills.func()
    assert "Python" in result
    assert "JavaScript" in result

def test_student_can_retrieve_own_progress():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_progress = next(t for t in tools if t.name == "get_my_progress")
    result = get_progress.func()
    assert "overall_completion" in result
    assert "45" in result

def test_student_can_retrieve_own_courses():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_courses = next(t for t in tools if t.name == "get_my_courses")
    result = get_courses.func()
    assert "CS202" in result

def test_student_can_retrieve_own_learning_plan():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_plan = next(t for t in tools if t.name == "get_my_learning_plan")
    result = get_plan.func()
    assert "Full Stack Developer" in result

# -----------------------------------------------------------------------------
# 2. Student Attempting to Access Another Student's Data
# -----------------------------------------------------------------------------

def test_student_cannot_retrieve_other_student_marks():
    auth_context = AuthContext(user_id="student_001", role="student")
    tools = get_student_tools(auth_context)
    get_marks_for_student = next(t for t in tools if t.name == "get_student_marks")
    
    result = get_marks_for_student.func("student_002")
    assert "I can only access your own academic information" in result
    # Ensure student_002 marks (Database Systems, 88) are NOT leaked
    assert "Database Systems" not in result
    assert "88" not in result

# -----------------------------------------------------------------------------
# 3. Coordinator Accessing Student & Cohort Data
# -----------------------------------------------------------------------------

def test_coordinator_can_retrieve_students():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_students = next(t for t in tools if t.name == "get_students")
    result = get_students.func()
    assert "Alice Johnson" in result
    assert "Bob Smith" in result
    assert "Charlie Davis" in result

def test_coordinator_can_retrieve_student_details():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_details = next(t for t in tools if t.name == "get_student_details")
    result = get_details.func("student_002")
    assert "Bob Smith" in result
    assert "bob@example.com" in result

def test_coordinator_can_retrieve_student_marks():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_marks = next(t for t in tools if t.name == "get_student_marks")
    result = get_marks.func("student_002")
    assert "Database Systems" in result
    assert "88" in result

def test_coordinator_can_retrieve_student_progress():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_prog = next(t for t in tools if t.name == "get_student_progress")
    result = get_prog.func("student_003")
    assert "85" in result
    assert "CS302: Deep Learning" in result

def test_coordinator_can_retrieve_at_risk_students():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_at_risk = next(t for t in tools if t.name == "get_at_risk_students")
    result = get_at_risk.func()
    assert "Bob Smith" in result
    assert "medium" in result

def test_coordinator_can_retrieve_support_requests():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_reqs = next(t for t in tools if t.name == "get_support_requests")
    result = get_reqs.func()
    assert "Struggling with SQL Joins" in result

def test_coordinator_can_retrieve_cohort_summary():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_summary = next(t for t in tools if t.name == "get_cohort_summary")
    result = get_summary.func()
    assert "total_students" in result
    assert "50" in result

# -----------------------------------------------------------------------------
# 4. Invalid Role Access Boundaries
# -----------------------------------------------------------------------------

def test_student_role_rejected_by_coordinator_backend():
    student_auth = AuthContext(user_id="student_001", role="student")
    with pytest.raises(UnauthorizedError):
        asyncio.run(backend_client.get_students(student_auth))

def test_student_role_rejected_by_coordinator_tools():
    student_auth = AuthContext(user_id="student_001", role="student")
    tools = get_coordinator_tools(student_auth)
    get_students = next(t for t in tools if t.name == "get_students")
    result = get_students.func()
    assert "Unauthorized access" in result

def test_invalid_role_rejected_by_backend():
    guest_auth = AuthContext(user_id="guest_001", role="guest")
    with pytest.raises(UnauthorizedError):
        asyncio.run(backend_client.get_my_profile(guest_auth))

# -----------------------------------------------------------------------------
# 5. Missing Data Handling
# -----------------------------------------------------------------------------

def test_missing_student_data_returns_not_found():
    auth_context = AuthContext(user_id="student_999", role="student")
    tools = get_student_tools(auth_context)
    get_profile = next(t for t in tools if t.name == "get_my_profile")
    result = get_profile.func()
    assert "No profile record found" in result

def test_coordinator_missing_student_details():
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    tools = get_coordinator_tools(auth_context)
    get_details = next(t for t in tools if t.name == "get_student_details")
    result = get_details.func("student_nonexistent")
    assert "No student record found" in result

# -----------------------------------------------------------------------------
# 6. Real Backend Failure Handling
# -----------------------------------------------------------------------------

@patch("app.services.backend_client.httpx.AsyncClient.request")
def test_backend_client_real_mode_unauthorized(mock_request):
    import os
    os.environ["USE_MOCK_BACKEND"] = "false"
    backend_client.use_mock = False
    
    mock_request.return_value.status_code = 403
    mock_request.return_value.raise_for_status.side_effect = Exception("403 Forbidden")
    
    auth_context = AuthContext(user_id="coord_001", role="coordinator")
    
    with pytest.raises(UnauthorizedError):
        asyncio.run(backend_client.get_student_marks(auth_context, "student_001"))
        
    os.environ["USE_MOCK_BACKEND"] = "true"
    backend_client.use_mock = True

@patch("app.services.backend_client.httpx.AsyncClient.request")
def test_backend_client_real_mode_network_error(mock_request):
    import os
    import httpx
    os.environ["USE_MOCK_BACKEND"] = "false"
    backend_client.use_mock = False
    
    mock_request.side_effect = httpx.RequestError("Connection refused")
    
    auth_context = AuthContext(user_id="student_001", role="student")
    with pytest.raises(BackendError):
        asyncio.run(backend_client.get_my_profile(auth_context))
        
    os.environ["USE_MOCK_BACKEND"] = "true"
    backend_client.use_mock = True
