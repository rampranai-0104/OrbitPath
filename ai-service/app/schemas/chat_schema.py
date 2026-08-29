from typing import Any, Dict, Optional
from pydantic import BaseModel, Field, field_validator


class ChatRequest(BaseModel):
    """
    Request model for the AI Chatbot endpoint.
    """
    message: str = Field(..., description="User message to the AI assistant")
    context: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Optional trusted backend context provided directly by OrbitPath"
    )

    @field_validator("message")
    @classmethod
    def validate_message(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("message cannot be empty")
        return v.strip()


class ChatResponse(BaseModel):
    """
    Response model for the AI Chatbot endpoint.
    """
    response: str = Field(..., description="Generated AI response message")
    user_id: str = Field(..., description="Unique ID of the user")
    role: str = Field(..., description="Role of the user")


class ClearHistoryResponse(BaseModel):
    """
    Response model for the Clear Conversation History endpoint.
    """
    message: str = Field(..., description="Status message explaining result")
    user_id: str = Field(..., description="Unique ID of the user")
    cleared: bool = Field(..., description="Whether history was cleared (True) or was empty (False)")
