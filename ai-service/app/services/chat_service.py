"""
Chat Service

Handles conversational logic and orchestration for the AI Chatbot.
Currently provides role-tailored initial responses for students and coordinators.
"""

STUDENT_DUMMY_RESPONSE = (
    "Hello! I am Orbit Guide. I am here to help you understand your academic progress, "
    "skills, career goals, and next steps."
)

COORDINATOR_DUMMY_RESPONSE = (
    "Hello! I am Orbit Guide. I can help you understand student progress, "
    "identify students who may need support, and suggest follow-up actions."
)


def get_chat_response(message: str, user_id: str, role: str) -> str:
    """
    Generate a response based on the user's role and message.

    Args:
        message (str): The user's input message.
        user_id (str): The unique identifier for the user.
        role (str): The role of the user ('student' or 'coordinator').

    Returns:
        str: Role-based chatbot response.
    """
    normalized_role = role.strip().lower()
    if normalized_role == "student":
        return STUDENT_DUMMY_RESPONSE
    elif normalized_role == "coordinator":
        return COORDINATOR_DUMMY_RESPONSE
    else:
        raise ValueError(f"Unsupported role: '{role}'. Must be 'student' or 'coordinator'.")


class ChatService:
    """
    Service class wrapper for chat operations.
    """

    @staticmethod
    def process_message(message: str, user_id: str, role: str) -> str:
        """
        Process incoming chat message and return role-based response.
        """
        return get_chat_response(message, user_id, role)
