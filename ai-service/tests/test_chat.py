"""
Tests for Chat API and Service Endpoints with Anti-Hallucination and Trusted Context Validation.

All external LLM calls are mocked to ensure deterministic, offline execution.

Coverage:
- GET /: Root health status
- GET /api/chat/health: Chatbot subservice health
- POST /api/chat:
    - Chat request without context (verifies no fabricated data is injected into LLM messages)
    - Chat request with trusted backend context (verifies context formatting in LLM messages)
    - Context isolation across distinct users
    - Coordinator chat without context (verifies role directive and absence of fabricated cohort data)
    - Multi-turn conversation memory continuity
    - Missing API key graceful fallback
    - Groq API error graceful fallback
    - Invalid role validation
    - Empty message validation
    - Empty user_id validation
- DELETE /api/chat/history/{user_id}:
    - Clear populated conversation history
    - Clear empty conversation history
"""

from unittest.mock import patch
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.llm_service import MissingAPIKeyError, LLMServiceError
from app.services.memory_service import clear_conversation, get_conversation_history

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_memory():
    """Ensure clean memory for all tests."""
    clear_conversation("student_001")
    clear_conversation("student_002")
    clear_conversation("student_003")
    clear_conversation("coord_101")
    clear_conversation("memory_user")
    clear_conversation("user_a")
    clear_conversation("user_b")
    yield
    clear_conversation("student_001")
    clear_conversation("student_002")
    clear_conversation("student_003")
    clear_conversation("coord_101")
    clear_conversation("memory_user")
    clear_conversation("user_a")
    clear_conversation("user_b")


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


@patch("app.services.chat_service.generate_llm_response")
def test_student_chat_without_context_no_hallucinations(mock_llm):
    """
    Verify that requests without context do NOT inject fabricated student profile data
    (no fabricated names, scores, or milestones).
    """
    mock_llm.return_value = (
        "Since you haven't shared your current technical background, a good starting point for "
        "backend development is learning Python, HTTP fundamentals, and relational databases."
    )

    payload = {
        "message": "I want to become a backend developer",
        "user_id": "student_001",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert data["user_id"] == "student_001"
    assert data["role"] == "student"
    assert "backend development" in data["response"]

    mock_llm.assert_called_once()
    called_messages = mock_llm.call_args.kwargs.get("messages")
    assert called_messages is not None

    # Inspect exact message contents sent to the LLM
    # 1. System Prompt with truthfulness rules
    assert "You are Orbit Guide" in called_messages[0]["content"]
    assert "IMPORTANT TRUTHFULNESS RULES" in called_messages[0]["content"]

    # 2. Role directive
    assert called_messages[1]["role"] == "system"
    assert "CURRENT USER ROLE: student" in called_messages[1]["content"]

    # 3. User message
    assert called_messages[2]["role"] == "user"
    assert called_messages[2]["content"] == "I want to become a backend developer"

    # Verify NO trusted context block and NO fabricated names/scores were added
    all_content = " ".join(msg["content"] for msg in called_messages)
    assert "Trusted Backend Context:" not in all_content
    assert "Alex Johnson" not in all_content
    assert "Database Systems: 72%" not in all_content

@patch("app.services.chat_service.generate_llm_response")
def test_system_prompt_includes_strict_rules(mock_llm):
    """
    Verify that the system prompt explicitly contains the new strict rules:
    - STRICT DATA GROUNDING
    - NO FAKE DASHBOARD ACTIONS
    - PLATFORM DATA ONLY
    """
    mock_llm.return_value = "Response"
    client.post("/api/chat", json={
        "message": "Hello",
        "user_id": "student_test_rules",
        "role": "student"
    })
    
    mock_llm.assert_called_once()
    called_messages = mock_llm.call_args.kwargs.get("messages")
    system_prompt = called_messages[0]["content"]
    
    assert "STRICT DATA GROUNDING" in system_prompt
    assert "NO FAKE DASHBOARD ACTIONS" in system_prompt
    assert "PLATFORM DATA ONLY" in system_prompt
    assert "FUTURE TOOL AWARENESS" in system_prompt


@patch("app.services.chat_service.generate_llm_response")
def test_student_chat_with_trusted_context(mock_llm):
    """
    Verify that when trusted context is provided, it is structured as a trusted system block.
    """
    mock_llm.return_value = (
        "Since your goal is backend development and you are a beginner in Python, "
        "I recommend starting with core Python syntax and building simple CLI tools."
    )

    payload = {
        "message": "What should I learn first?",
        "user_id": "student_001",
        "role": "student",
        "context": {
            "goal": "backend developer",
            "skills": {
                "python": "beginner"
            }
        }
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    mock_llm.assert_called_once()
    called_messages = mock_llm.call_args.kwargs.get("messages")
    assert called_messages is not None

    # Verify trusted context exists in the messages sent to LLM
    context_msg = next((m for m in called_messages if "Trusted Backend Context:" in m["content"]), None)
    assert context_msg is not None
    assert context_msg["role"] == "system"
    assert '"goal": "backend developer"' in context_msg["content"]
    assert '"python": "beginner"' in context_msg["content"]
    assert "Do not infer, assume, or fabricate additional user data." in context_msg["content"]


@patch("app.services.chat_service.generate_llm_response")
def test_coordinator_chat_without_context(mock_llm):
    """
    Verify coordinator queries without context receive anti-hallucination guidance
    without fabricated student records or alerts.
    """
    mock_llm.return_value = (
        "I can help prioritize students, but I need information such as academic performance, "
        "activity levels, risk indicators, or pending support requests."
    )

    payload = {
        "message": "Which student should I prioritize?",
        "user_id": "coord_101",
        "role": "coordinator"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    mock_llm.assert_called_once()
    called_messages = mock_llm.call_args.kwargs.get("messages")
    assert called_messages is not None

    # Role directive must specify coordinator
    assert "CURRENT USER ROLE: coordinator" in called_messages[1]["content"]

    # Verify no fabricated coordinator or student records are present
    all_content = " ".join(msg["content"] for msg in called_messages)
    assert "Sarah Wilson" not in all_content
    assert "student_014" not in all_content


@patch("app.services.chat_service.generate_llm_response")
def test_context_isolation_across_users(mock_llm):
    """
    Verify context supplied for user_a is not attached to user_b's request.
    """
    mock_llm.return_value = "Response"

    # User A sends request with context
    client.post("/api/chat", json={
        "message": "My skills",
        "user_id": "user_a",
        "role": "student",
        "context": {"skills": {"python": "advanced"}}
    })
    call_1_messages = mock_llm.call_args_list[0].kwargs.get("messages")
    assert any("advanced" in m["content"] for m in call_1_messages)

    # User B sends request without context
    client.post("/api/chat", json={
        "message": "What should I learn?",
        "user_id": "user_b",
        "role": "student"
    })
    call_2_messages = mock_llm.call_args_list[1].kwargs.get("messages")
    assert not any("advanced" in m["content"] for m in call_2_messages)
    assert not any("Trusted Backend Context:" in m["content"] for m in call_2_messages)


@patch("app.services.chat_service.generate_llm_response")
def test_multi_turn_conversation_flow(mock_llm):
    """Verify that consecutive calls preserve conversation history."""
    mock_llm.side_effect = [
        "First response: Backend roadmap overview.",
        "Second response: Start with Python and FastAPI."
    ]

    user_id = "memory_user"

    # Turn 1
    resp1 = client.post("/api/chat", json={
        "message": "I want to become a backend developer",
        "user_id": user_id,
        "role": "student"
    })
    assert resp1.status_code == 200

    # Turn 2
    resp2 = client.post("/api/chat", json={
        "message": "What should I learn first?",
        "user_id": user_id,
        "role": "student"
    })
    assert resp2.status_code == 200

    # Verify that Turn 2 includes Turn 1 user and assistant turns
    call_args_turn2 = mock_llm.call_args_list[1]
    messages_sent = call_args_turn2.kwargs.get("messages")
    assert messages_sent is not None
    assert any(m["role"] == "user" and m["content"] == "I want to become a backend developer" for m in messages_sent)
    assert any(m["role"] == "assistant" and m["content"] == "First response: Backend roadmap overview." for m in messages_sent)
    assert messages_sent[-1]["content"] == "What should I learn first?"


@patch("app.services.chat_service.generate_llm_response")
def test_chat_missing_api_key_fallback(mock_llm):
    """Verify that a missing API key returns a safe, user-friendly fallback response."""
    mock_llm.side_effect = MissingAPIKeyError("GROQ_API_KEY is not set.")

    payload = {
        "message": "Tell me about software career tracks",
        "user_id": "student_002",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert data["user_id"] == "student_002"
    assert "not yet configured" in data["response"].lower() or "groq_api_key" in data["response"].lower()


@patch("app.services.chat_service.generate_llm_response")
def test_chat_llm_service_error_fallback(mock_llm):
    """Verify that an LLM API error returns a safe, user-friendly fallback response."""
    mock_llm.side_effect = LLMServiceError(
        "The AI service is currently experiencing high demand. Please try again in a few moments."
    )

    payload = {
        "message": "Hello AI",
        "user_id": "student_003",
        "role": "student"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert data["user_id"] == "student_003"
    assert data["response"] == (
        "The AI service is currently experiencing high demand. Please try again in a few moments."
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


@patch("app.services.chat_service.generate_llm_response")
def test_delete_conversation_history(mock_llm):
    """Verify that DELETE /api/chat/history/{user_id} clears history and handles empty state."""
    mock_llm.return_value = "Hello student"
    user_id = "student_001"

    # Send a message to create history
    client.post("/api/chat", json={
        "message": "Initial message",
        "user_id": user_id,
        "role": "student"
    })
    assert len(get_conversation_history(user_id)) == 2

    # Delete history
    delete_resp = client.delete(f"/api/chat/history/{user_id}")
    assert delete_resp.status_code == 200
    del_data = delete_resp.json()
    assert del_data["cleared"] is True
    assert del_data["user_id"] == user_id
    assert "cleared successfully" in del_data["message"].lower()
    assert get_conversation_history(user_id) == []

    # Second delete when already empty
    second_delete = client.delete(f"/api/chat/history/{user_id}")
    assert second_delete.status_code == 200
    second_data = second_delete.json()
    assert second_data["cleared"] is False
    assert "no conversation history found" in second_data["message"].lower()
