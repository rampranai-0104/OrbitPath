"""
Memory Service

Provides in-memory conversation history management for active chat sessions.
Stores messages indexed by user_id and limits history to the latest 10 messages
to prevent context overflow and reduce token consumption.
"""

from typing import Dict, List
from app.utils.logger import logger

# Maximum number of history messages retained per user
MAX_HISTORY_MESSAGES = 10

# In-memory storage: {user_id: [{"role": "user"|"assistant", "content": "..."}]}
_conversation_memory: Dict[str, List[Dict[str, str]]] = {}


def get_conversation_history(user_id: str) -> List[Dict[str, str]]:
    """
    Retrieve the conversation history for a given user.

    Args:
        user_id (str): Unique identifier for the user.

    Returns:
        List[Dict[str, str]]: List of message dictionaries with 'role' and 'content'.
    """
    history = _conversation_memory.get(user_id, [])
    # Return a copy to prevent accidental external mutation
    return [msg.copy() for msg in history]


def add_message(user_id: str, role: str, content: str) -> None:
    """
    Add a message to the user's conversation history and truncate to MAX_HISTORY_MESSAGES.

    Args:
        user_id (str): Unique identifier for the user.
        role (str): Role of the message sender ('user' or 'assistant').
        content (str): Text content of the message.
    """
    if not user_id or not content:
        return

    if user_id not in _conversation_memory:
        _conversation_memory[user_id] = []

    _conversation_memory[user_id].append({
        "role": role,
        "content": content
    })

    # Keep only the latest MAX_HISTORY_MESSAGES messages
    if len(_conversation_memory[user_id]) > MAX_HISTORY_MESSAGES:
        _conversation_memory[user_id] = _conversation_memory[user_id][-MAX_HISTORY_MESSAGES:]

    logger.debug(
        f"[Memory] Added message for user '{user_id}'. Current history length: {len(_conversation_memory[user_id])}"
    )


def clear_conversation(user_id: str) -> bool:
    """
    Clear the conversation history for a specific user.

    Args:
        user_id (str): Unique identifier for the user.

    Returns:
        bool: True if history was found and cleared, False if no history existed.
    """
    if user_id in _conversation_memory and len(_conversation_memory[user_id]) > 0:
        del _conversation_memory[user_id]
        logger.info(f"[Memory] Cleared conversation history for user '{user_id}'")
        return True
    elif user_id in _conversation_memory:
        del _conversation_memory[user_id]
        return False

    return False


def get_all_active_users_count() -> int:
    """
    Get the total count of users with active memory sessions.
    """
    return len(_conversation_memory)


class MemoryService:
    """
    Class wrapper for conversation memory operations.
    """

    @staticmethod
    def get_history(user_id: str) -> List[Dict[str, str]]:
        return get_conversation_history(user_id)

    @staticmethod
    def add(user_id: str, role: str, content: str) -> None:
        add_message(user_id, role, content)

    @staticmethod
    def clear(user_id: str) -> bool:
        return clear_conversation(user_id)
