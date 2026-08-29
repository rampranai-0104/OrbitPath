"""
Unit Tests for Conversation Memory Service.

Coverage:
- Conversation history storage and retrieval
- Multi-turn conversation persistence for the same user
- Role/user isolation (different users having separate conversations)
- Truncation to 10 messages limit
- Clearing conversation history
"""

import pytest
from app.services.memory_service import (
    get_conversation_history,
    add_message,
    clear_conversation,
    MAX_HISTORY_MESSAGES,
)


@pytest.fixture(autouse=True)
def clean_memory():
    """Ensure clean memory state before and after each test."""
    clear_conversation("user_test_1")
    clear_conversation("user_test_2")
    clear_conversation("student_001")
    clear_conversation("coord_101")
    yield
    clear_conversation("user_test_1")
    clear_conversation("user_test_2")
    clear_conversation("student_001")
    clear_conversation("coord_101")


def test_empty_history():
    """Verify that an unknown user returns an empty history list."""
    history = get_conversation_history("user_test_1")
    assert history == []


def test_add_and_retrieve_messages():
    """Verify that added user and assistant messages are accurately stored and retrieved."""
    user_id = "user_test_1"
    add_message(user_id, "user", "I want to learn Python")
    add_message(user_id, "assistant", "Python is great for backend and AI.")

    history = get_conversation_history(user_id)
    assert len(history) == 2
    assert history[0] == {"role": "user", "content": "I want to learn Python"}
    assert history[1] == {"role": "assistant", "content": "Python is great for backend and AI."}


def test_user_isolation():
    """Verify that conversations for different users remain completely isolated."""
    user_1 = "student_001"
    user_2 = "coord_101"

    add_message(user_1, "user", "Student asking about career track")
    add_message(user_1, "assistant", "Career advice for student")

    add_message(user_2, "user", "Coordinator asking for analytics")
    add_message(user_2, "assistant", "Analytics summary for coordinator")

    history_1 = get_conversation_history(user_1)
    history_2 = get_conversation_history(user_2)

    assert len(history_1) == 2
    assert len(history_2) == 2
    assert history_1[0]["content"] == "Student asking about career track"
    assert history_2[0]["content"] == "Coordinator asking for analytics"


def test_memory_limit_ten_messages():
    """Verify that conversation history is capped at the latest 10 messages."""
    user_id = "user_test_1"

    # Add 14 messages (7 user queries + 7 assistant responses)
    for i in range(14):
        role = "user" if i % 2 == 0 else "assistant"
        add_message(user_id, role, f"Message {i}")

    history = get_conversation_history(user_id)
    assert len(history) == MAX_HISTORY_MESSAGES
    assert len(history) == 10

    # The oldest retained message should be message 4 (indices 0..3 were dropped)
    assert history[0]["content"] == "Message 4"
    assert history[-1]["content"] == "Message 13"


def test_clear_conversation():
    """Verify that clear_conversation removes user history and returns correct boolean."""
    user_id = "user_test_1"

    # Clearing empty history returns False
    assert clear_conversation(user_id) is False

    # Add message
    add_message(user_id, "user", "Hello world")
    assert len(get_conversation_history(user_id)) == 1

    # Clearing populated history returns True and empties the store
    assert clear_conversation(user_id) is True
    assert get_conversation_history(user_id) == []
