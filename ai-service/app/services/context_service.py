"""
Context Service

Handles validation and formatting of trusted backend context.
Ensures context payloads provided by the OrbitPath backend are cleanly
serialized and explicitly framed for anti-hallucination compliance.
"""

import json
from typing import Any, Dict, Optional
from app.utils.logger import logger


def format_user_context(context: Optional[Dict[str, Any]]) -> str:
    """
    Format optional trusted backend context into a structured system block.

    Args:
        context (Optional[Dict[str, Any]]): Structured context dictionary provided by caller/backend.

    Returns:
        str: Formatted context prompt string, or empty string if context is empty or None.
    """
    if not context:
        return ""

    try:
        serialized_context = json.dumps(context, indent=2, default=str)
    except Exception as e:
        logger.error(f"[Context] Error serializing backend context to JSON: {str(e)}", exc_info=True)
        return ""

    return (
        "Trusted Backend Context:\n"
        f"{serialized_context}\n\n"
        "Use only this information for personalization. "
        "Do not infer, assume, or fabricate additional user data."
    )


class ContextService:
    """
    Class wrapper for context formatting operations.
    """

    @staticmethod
    def format(context: Optional[Dict[str, Any]]) -> str:
        return format_user_context(context)
