from fastapi import APIRouter, HTTPException, status
from app.schemas.chat_schema import ChatRequest, ChatResponse
from app.services.chat_service import get_chat_response
from app.utils.logger import logger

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


@router.post("", response_model=ChatResponse, status_code=status.HTTP_200_OK)
@router.post("/", response_model=ChatResponse, include_in_schema=False)
async def handle_chat(request: ChatRequest) -> ChatResponse:
    """
    Handle incoming chat messages for students and coordinators.
    Accessible at: POST /api/chat
    """
    try:
        reply = get_chat_response(
            message=request.message,
            user_id=request.user_id,
            role=request.role
        )
        return ChatResponse(
            response=reply,
            user_id=request.user_id,
            role=request.role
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
