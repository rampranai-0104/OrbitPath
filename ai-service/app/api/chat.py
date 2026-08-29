from fastapi import APIRouter, HTTPException, status, Header
from app.schemas.chat_schema import ChatRequest, ChatResponse, ClearHistoryResponse
from app.services.chat_service import get_chat_response
from app.services.memory_service import clear_conversation
from app.utils.logger import logger
from typing import Optional

router = APIRouter(tags=["Chat"])


@router.get("/health")
async def chat_health():
    """
    Health check endpoint for the AI Chatbot service.
    Accessible at: GET /api/chat/health
    """
    return {
        "status": "AI chatbot service is healthy"
    }


import os
import jwt

@router.post("", response_model=ChatResponse, status_code=status.HTTP_200_OK)
@router.post("/", response_model=ChatResponse, include_in_schema=False)
def handle_chat(
    request: ChatRequest,
    authorization: Optional[str] = Header(None)
) -> ChatResponse:
    """
    Handle incoming chat messages for students and coordinators.
    Supports optional trusted backend context and multi-turn memory.
    Accessible at: POST /api/chat
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header"
        )
    
    access_token = authorization.split(" ")[1]
    jwt_secret = os.getenv("JWT_SECRET", "")
    
    try:
        # Note: Node.js backend uses jsonwebtoken which defaults to HS256
        decoded = jwt.decode(access_token, jwt_secret, algorithms=["HS256"])
        user_id = decoded.get("id")
        role = decoded.get("role")
        
        if not user_id or not role:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="JWT payload missing required 'id' or 'role'"
            )
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError as e:
        logger.warning(f"Invalid JWT: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token"
        )

    try:
        reply = get_chat_response(
            message=request.message,
            user_id=user_id,
            role=role,
            context=request.context,
            access_token=access_token
        )
        return ChatResponse(
            response=reply,
            user_id=user_id,
            role=role
        )
    except ValueError as e:
        logger.warning(f"Validation error in chat processing: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in handle_chat: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing the chat message."
        )


@router.delete("/history/{user_id}", response_model=ClearHistoryResponse, status_code=status.HTTP_200_OK)
async def clear_chat_history(user_id: str) -> ClearHistoryResponse:
    """
    Clear conversation memory for a specific user.
    Accessible at: DELETE /api/chat/history/{user_id}
    """
    try:
        clean_user_id = user_id.strip()
        if not clean_user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="user_id cannot be empty"
            )

        was_cleared = clear_conversation(clean_user_id)
        if was_cleared:
            return ClearHistoryResponse(
                message="Conversation history cleared successfully.",
                user_id=clean_user_id,
                cleared=True
            )
        else:
            return ClearHistoryResponse(
                message="No conversation history found for this user.",
                user_id=clean_user_id,
                cleared=False
            )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error clearing history for user '{user_id}': {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while clearing conversation history."
        )

