"""
Tests for Chat API and Service Endpoints.

Coverage:
- GET /: Root health status
- GET /api/chat/health: Chatbot subservice health
- POST /api/chat:
    - Successful student request
    - Successful coordinator request
    - Invalid role validation
    - Empty message validation
"""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_endpoint():
    """Verify that GET / returns the expected service status message."""
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Orbit Guide AI Service Running"}


def test_chat_health_endpoint():
    """Verify that GET /api/chat/health returns the expected health status."""
    response = client.get("/api/chat/health")
    assert response.status_code == 200
    assert response.json() == {"status": "AI chatbot service is healthy"}


def test_student_chat_success():
    """Verify that POST /api/chat handles student requests correctly."""
    payload = {
        "message": "How do I choose my next project milestone?",
        "user_id": "student_001",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert data["user_id"] == "student_001"
    assert data["role"] == "student"
    assert data["response"] == (
        "Hello! I am Orbit Guide. I am here to help you understand your academic progress, "
        "skills, career goals, and next steps."
    )


def test_coordinator_chat_success():
    """Verify that POST /api/chat handles coordinator requests correctly."""
    payload = {
        "message": "Show me student engagement metrics for batch 2026",
        "user_id": "coordinator_101",
        "role": "coordinator"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert data["user_id"] == "coordinator_101"
    assert data["role"] == "coordinator"
    assert data["response"] == (
        "Hello! I am Orbit Guide. I can help you understand student progress, "
        "identify students who may need support, and suggest follow-up actions."
    )


def test_chat_invalid_role():
    """Verify that POST /api/chat rejects requests with an invalid role."""
    payload = {
        "message": "Hello AI",
        "user_id": "user_999",
        "role": "admin"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 422


def test_chat_empty_message():
    """Verify that POST /api/chat rejects requests with an empty or whitespace message."""
    payload = {
        "message": "   ",
        "user_id": "student_001",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 422


def test_chat_empty_user_id():
    """Verify that POST /api/chat rejects requests with an empty user_id."""
    payload = {
        "message": "Hello",
        "user_id": "",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 422
