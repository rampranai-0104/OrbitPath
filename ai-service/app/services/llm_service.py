"""
LLM Service

Responsible solely for communication with the Groq API.
Handles client initialization, message completions, model configuration,
multi-turn conversation payload execution, and secure diagnostic error handling.
"""

import os
from pathlib import Path
from typing import Dict, List, Optional
from dotenv import load_dotenv
from groq import (
    Groq,
    APIError,
    APIStatusError,
    AuthenticationError,
    RateLimitError,
    APIConnectionError,
    NotFoundError,
    BadRequestError,
)
from app.utils.logger import logger

# Ensure .env is loaded reliably from ai-service root
BASE_DIR = Path(__file__).resolve().parent.parent.parent
env_file = BASE_DIR / ".env"
if env_file.exists():
    load_dotenv(dotenv_path=env_file, override=True)
else:
    load_dotenv()

DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile"


class LLMServiceError(Exception):
    """Base exception for errors during LLM communication."""
    pass


class MissingAPIKeyError(LLMServiceError):
    """Raised when the GROQ_API_KEY environment variable is not configured."""
    pass


def generate_llm_response(
    system_prompt: Optional[str] = None,
    user_message: Optional[str] = None,
    messages: Optional[List[Dict[str, str]]] = None,
    model: Optional[str] = None
) -> str:
    """
    Send conversation messages to the Groq chat completion API.
    Supports either a pre-built messages array (with history) or standalone system_prompt + user_message.

    Args:
        system_prompt (str, optional): Persona/instructions for the AI model.
        user_message (str, optional): Current user query.
        messages (List[Dict[str, str]], optional): Complete list of role/content dictionaries.
        model (str, optional): Target Groq model.

    Returns:
        str: Generated AI response text.

    Raises:
        MissingAPIKeyError: If GROQ_API_KEY is not configured.
        LLMServiceError: If the Groq API call fails.
    """
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    target_model = (model or os.getenv("GROQ_MODEL") or DEFAULT_GROQ_MODEL).strip()
    # Strip Litellm provider prefix if present, as Groq SDK doesn't expect it
    if target_model.startswith("openai/"):
        target_model = target_model[7:]

    # Construct messages array if not supplied directly
    if messages is not None:
        payload_messages = messages
    else:
        payload_messages = []
        if system_prompt:
            payload_messages.append({"role": "system", "content": system_prompt})
        if user_message:
            payload_messages.append({"role": "user", "content": user_message})

    logger.info(
        f"[LLM Request] Target model: '{target_model}' | Messages count: {len(payload_messages)} | GROQ_API_KEY configured: {bool(api_key)}"
    )

    if not api_key:
        logger.error("[LLM Error] Category: MissingConfiguration | GROQ_API_KEY is not set or is empty in .env.")
        raise MissingAPIKeyError(
            "AI service configuration is incomplete. Please ensure GROQ_API_KEY is set in your .env file."
        )

    if not payload_messages:
        logger.error("[LLM Error] Category: EmptyPayload | No messages provided to generate_llm_response.")
        raise LLMServiceError("No messages provided for completion.")

    try:
        client = Groq(api_key=api_key)
        chat_completion = client.chat.completions.create(
            model=target_model,
            messages=payload_messages,
            temperature=0.7,
        )

        if not chat_completion.choices or not chat_completion.choices[0].message:
            logger.error(f"[LLM Error] Category: EmptyResponse | Model '{target_model}' returned no choices.")
            raise LLMServiceError("The AI model returned an empty response.")

        content = chat_completion.choices[0].message.content
        if not content:
            logger.error(f"[LLM Error] Category: EmptyContent | Model '{target_model}' message content is empty.")
            raise LLMServiceError("The AI model returned an empty message content.")

        logger.info(f"[LLM Success] Successfully received completion from model '{target_model}' ({len(content)} chars)")
        return content.strip()

    except NotFoundError as e:
        status_code = getattr(e, "status_code", 404)
        error_body = getattr(e, "body", str(e))
        logger.error(
            f"[LLM Error] Category: ModelNotFound/NotFoundError | Status: {status_code} | "
            f"Model: '{target_model}' | Diagnostics: {error_body}"
        )
        raise LLMServiceError(
            "The AI service encountered an error while processing your request. Please try again later."
        ) from e

    except AuthenticationError as e:
        status_code = getattr(e, "status_code", 401)
        logger.error(
            f"[LLM Error] Category: AuthenticationError | Status: {status_code} | "
            f"Diagnostics: Invalid or unauthorized GROQ_API_KEY."
        )
        raise LLMServiceError(
            "Authentication failed with the AI service. Please verify that your GROQ_API_KEY is valid."
        ) from e

    except RateLimitError as e:
        status_code = getattr(e, "status_code", 429)
        logger.warning(
            f"[LLM Warning] Category: RateLimitError | Status: {status_code} | "
            f"Diagnostics: Rate limit reached on model '{target_model}'."
        )
        raise LLMServiceError(
            "The AI service is currently experiencing high demand. Please try again in a few moments."
        ) from e

    except APIConnectionError as e:
        logger.error(
            f"[LLM Error] Category: APIConnectionError | Diagnostics: Failed to establish network connection to Groq API."
        )
        raise LLMServiceError(
            "Unable to connect to the AI provider. Please check your network connection or try again."
        ) from e

    except BadRequestError as e:
        status_code = getattr(e, "status_code", 400)
        error_body = getattr(e, "body", str(e))
        logger.error(
            f"[LLM Error] Category: BadRequestError | Status: {status_code} | "
            f"Model: '{target_model}' | Diagnostics: {error_body}"
        )
        raise LLMServiceError(
            "The AI service encountered an error while processing your request. Please try again later."
        ) from e

    except APIStatusError as e:
        status_code = getattr(e, "status_code", "Unknown")
        error_body = getattr(e, "body", str(e))
        logger.error(
            f"[LLM Error] Category: APIStatusError ({type(e).__name__}) | Status: {status_code} | "
            f"Diagnostics: {error_body}"
        )
        raise LLMServiceError(
            "The AI service encountered an error while processing your request. Please try again later."
        ) from e

    except APIError as e:
        logger.error(
            f"[LLM Error] Category: APIError ({type(e).__name__}) | Diagnostics: {str(e)}"
        )
        raise LLMServiceError(
            "The AI service encountered an error while processing your request. Please try again later."
        ) from e

    except MissingAPIKeyError:
        raise

    except Exception as e:
        logger.error(
            f"[LLM Error] Category: UnexpectedException ({type(e).__name__}) | Diagnostics: {str(e)}",
            exc_info=True
        )
        raise LLMServiceError(
            "An unexpected error occurred while communicating with the AI service."
        ) from e


class LLMService:
    """
    Class-based interface for LLM operations.
    """

    @staticmethod
    def generate_response(
        system_prompt: Optional[str] = None,
        user_message: Optional[str] = None,
        messages: Optional[List[Dict[str, str]]] = None,
        model: Optional[str] = None
    ) -> str:
        """
        Generate response text via Groq LLM.
        """
        return generate_llm_response(
            system_prompt=system_prompt,
            user_message=user_message,
            messages=messages,
            model=model
        )
