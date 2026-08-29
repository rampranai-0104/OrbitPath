from pydantic import BaseModel, Field, field_validator


class ChatRequest(BaseModel):
    """
    Request model for the AI Chatbot endpoint.
    """
    message: str = Field(..., description="User message to the AI assistant")
    user_id: str = Field(..., description="Unique ID of the user")
    role: str = Field(..., description="Role of the user ('student' or 'coordinator')")

    @field_validator("message")
    @classmethod
    def validate_message(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("message cannot be empty")
        return v.strip()

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("user_id cannot be empty")
        return v.strip()

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        if not v:
            raise ValueError("role cannot be empty")
        cleaned_role = v.strip().lower()
        if cleaned_role not in {"student", "coordinator"}:
            raise ValueError("role must be either 'student' or 'coordinator'")
        return cleaned_role


class ChatResponse(BaseModel):
    """
    Response model for the AI Chatbot endpoint.
    """
    response: str = Field(..., description="Generated AI response message")
    user_id: str = Field(..., description="Unique ID of the user")
    role: str = Field(..., description="Role of the user")
