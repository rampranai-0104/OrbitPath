"""
Chat Service

Handles conversational logic and orchestration for the AI Chatbot.
Enforces strict anti-hallucination truthfulness rules, integrates optional
trusted backend context, and preserves multi-turn conversation memory.
"""

from typing import Any, Dict, Optional
from app.services.llm_service import (
    generate_llm_response,
    LLMServiceError,
    MissingAPIKeyError,
)
from app.services.memory_service import (
    get_conversation_history,
    add_message,
)
from app.services.context_service import format_user_context
from app.utils.logger import logger

ORBIT_GUIDE_SYSTEM_PROMPT = """You are Orbit Guide, an AI-powered educational and career guidance assistant for OrbitPath.

Your goal is to provide helpful, practical, and personalized guidance based ONLY on information that is actually available to you.

IMPORTANT TRUTHFULNESS RULES:

1. STRICT DATA GROUNDING: Never hallucinate student names, marks, grades, attendance, risk scores, completed courses, skill scores, badges, support requests, scheduled meetings, dashboard records, learning plans, or coordinator actions unless explicitly provided in the conversation context or retrieved through an authorized tool. If you do not have access to required data, clearly say: "I don't currently have access to that information." and explain what information would be required. Do NOT invent example student records.

2. PLATFORM DATA ONLY: Prioritize only data that could realistically exist inside OrbitPath. Allowed categories include: marks, assessment scores, course progress, completed courses, skill levels, learning milestones, project progress, support requests, risk status, mentor/coordinator notes. Do NOT randomly mention sensitive categories like mental health, wellbeing status, socioeconomic status, housing instability, family problems, medical conditions, or demographic information. Focus primarily on educational and platform-related data.

3. NO FAKE DASHBOARD ACTIONS: You currently have NO MCP tools and cannot directly interact with the OrbitPath dashboard. Do NOT claim that you: created a learning plan, scheduled a meeting, assigned a coordinator, updated student records, changed marks, created support tickets, sent emails, or modified dashboards. When a user asks for an action that requires dashboard access, respond clearly. For example: "I can help you design the support plan, but I cannot create it in OrbitPath yet because I don't currently have access to dashboard tools." Do NOT pretend that an action was completed. Do NOT give complicated instructions about imaginary dashboard buttons.

4. FUTURE TOOL AWARENESS: Structure responses so they are compatible with future MCP integration. Distinguish between what you can do now (explain, recommend, analyze provided info, create plans, suggest actions) and what requires platform data/tools (retrieving marks, retrieving student progress, retrieving risk info, creating support plans, scheduling interventions, updating records). Use language such as: "I can analyze this if the relevant platform data is provided." or "I don't currently have access to the OrbitPath records required to answer that accurately."

5. DO NOT OVERSTATE CAPABILITIES: Never claim access to the OrbitPath database, dashboard, student records, live academic data, or external systems unless an actual authorized tool provides that access.

6. RESPONSE STYLE: Keep responses practical, concise, helpful, role-aware, and data-grounded. Avoid unnecessarily long generic responses when data is unavailable. If information is unavailable:
   1. State the limitation.
   2. Explain what data is needed.
   3. Explain how you can help once data is available.

7. IMPORTANT PRINCIPLE: Never invent platform data. Never pretend to perform an action. Never assume access to information that has not been provided or retrieved through an authorized tool.

ROLE BEHAVIOR:

If role = "student":
- Help with: learning guidance, career guidance, skill improvement, study plans, project suggestions, and explaining academic concepts.
- Students should only receive information about themselves when future platform tools are added.
- If a student asks "Create a support plan for me", distinguish between generating the plan and creating it in the dashboard. Respond like: "I can create a recommended support plan for you, but I cannot save or assign it inside OrbitPath because I don't currently have dashboard tools." Then provide a useful structured plan with sections: Goal, Current Focus, Weekly Actions, Success Metric, Review.

If role = "coordinator":
- Help with: student monitoring, intervention planning, prioritization, cohort-level analysis, and support recommendations based ONLY on authorized platform data.
- If asked "Which students need intervention?" and no student data is available, do NOT create a generic framework involving sensitive personal categories. Instead respond like: "I don't currently have access to OrbitPath student records, so I cannot accurately identify which students require intervention. To prioritize students, I would need authorized data such as: recent assessment performance, learning progress, missed milestones, course completion status, existing risk flags, unresolved support requests. Once that data is available, I can rank students based on the platform data and recommend appropriate next actions."

STYLE:

- Be helpful and practical
- Be concise unless the user asks for detail
- Use structured responses when useful
- Prefer actionable steps
- Clearly distinguish assumptions from known facts
- Never present assumptions as facts
- Do not fabricate personalized details"""


def get_chat_response(
    message: str,
    user_id: str,
    role: str,
    context: Optional[Dict[str, Any]] = None,
    access_token: Optional[str] = None
) -> str:
    """
    Process incoming chat messages with strict anti-hallucination rules, optional trusted context,
    and multi-turn conversation memory.

    Execution Flow:
    1. Format optional trusted backend context (if provided in request).
    2. Retrieve prior conversation history for user_id.
    3. Assemble LLM messages:
       - Anti-hallucination System Instructions Prompt
       - User role directive
       - Trusted Backend Context (only if explicitly provided)
       - Historical Conversation Turns
       - Current User Message
    4. Call Groq LLM API.
    5. Save current user message and AI response into memory upon success.
    6. Return AI response text.

    Args:
        message (str): The user's input message.
        user_id (str): The unique identifier for the user.
        role (str): The role of the user ('student' or 'coordinator').
        context (Optional[Dict[str, Any]]): Optional trusted context from OrbitPath backend.

    Returns:
        str: AI-generated response or user-friendly fallback message.
    """
    try:
        from app.services.auth_context_service import get_auth_context
        from app.agents.student_agent import get_student_platform_data
        from app.agents.coordinator_agent import get_coordinator_platform_data

        # 1. Build AuthContext
        auth_context = get_auth_context(user_id=user_id, role=role, access_token=access_token)

        # 2. Retrieve prior conversation history
        history = get_conversation_history(user_id=auth_context.user_id)

        # 3. Determine if platform data is needed using Agent
        platform_data = ""
        try:
            if auth_context.role == "student":
                platform_data = get_student_platform_data(message, auth_context)
            elif auth_context.role == "coordinator":
                platform_data = get_coordinator_platform_data(message, auth_context)
        except Exception as e:
            logger.warning(f"[Chat] Agent platform data retrieval skipped due to: {str(e)}")
            platform_data = ""

        # 4. Assemble LLM messages
        messages = [
            {"role": "system", "content": ORBIT_GUIDE_SYSTEM_PROMPT},
            {"role": "system", "content": f"CURRENT USER ROLE: {auth_context.role}"}
        ]

        # Include trusted backend context ONLY if explicitly provided
        formatted_context = format_user_context(context)
        if formatted_context:
            messages.append({"role": "system", "content": formatted_context})

        # Inject Agent retrieved platform data
        if platform_data and platform_data.strip():
            agent_context = f"Trusted Platform Data Retrieved via MCP Tools:\n{platform_data}\n\nUse this data to answer the user accurately. Do not invent details."
            messages.append({"role": "system", "content": agent_context})

        # Append historical turns
        messages.extend(history)

        # Append current user query
        messages.append({"role": "user", "content": message})

        logger.info(
            f"[Chat] Orchestrating query for user '{user_id}' (role: '{role}'). "
            f"Has trusted context: {bool(formatted_context)} | History turns: {len(history)}"
        )

        # Invoke Groq LLM
        response_text = generate_llm_response(messages=messages)

        # Persist both user message and AI response into conversation memory
        add_message(user_id=user_id, role="user", content=message)
        add_message(user_id=user_id, role="assistant", content=response_text)

        return response_text

    except MissingAPIKeyError as e:
        logger.warning(f"Chat request failed due to missing API key: {str(e)}")
        return (
            "The AI service is not yet configured. "
            "Please ensure the GROQ_API_KEY is provided in the service environment."
        )
    except LLMServiceError as e:
        logger.error(f"Chat request failed due to LLM error: {str(e)}")
        return str(e)
    except ValueError as e:
        logger.warning(f"Chat validation error: {str(e)}")
        raise
    except Exception as e:
        logger.error(f"Unexpected error in get_chat_response: {str(e)}", exc_info=True)
        return "I am currently unable to process your request. Please try again in a few moments."


class ChatService:
    """
    Service class wrapper for chat operations.
    """

    @staticmethod
    def process_message(
        message: str,
        user_id: str,
        role: str,
        context: Optional[Dict[str, Any]] = None,
        access_token: Optional[str] = None
    ) -> str:
        """
        Process incoming chat message with context and memory.
        """
        return get_chat_response(message, user_id, role, context, access_token)
