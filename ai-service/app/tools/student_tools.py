import json
import asyncio
from crewai.tools import tool
from app.services.backend_client import backend_client, BackendError, NotFoundError, UnauthorizedError
from app.services.auth_context_service import AuthContext
from app.utils.logger import logger

def _run_async(coro):
    """Helper to run async coroutine synchronously."""
    try:
        loop = asyncio.get_running_loop()
        import nest_asyncio
        nest_asyncio.apply()
        return loop.run_until_complete(coro)
    except RuntimeError:
        return asyncio.run(coro)

def get_student_tools(auth_context: AuthContext):
    """
    Returns role-restricted tools bound to the authenticated student's AuthContext.
    Student tools NEVER accept an arbitrary student_id parameter and always use auth_context.user_id.
    """
    
    @tool("get_my_profile")
    def get_my_profile(dummy: str = "") -> str:
        """Fetch the authenticated student's profile information."""
        try:
            data = _run_async(backend_client.get_my_profile(auth_context))
            logger.info(f"[TOOL] get_my_profile | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            logger.warning(f"[TOOL] get_my_profile | role={auth_context.role} | user={auth_context.user_id} | success=False | Unauthorized")
            return "Unauthorized access: You cannot access profile data with your current role."
        except NotFoundError:
            logger.info(f"[TOOL] get_my_profile | role={auth_context.role} | user={auth_context.user_id} | success=False | NotFound")
            return "No profile record found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_profile | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve profile data at this time."

    @tool("get_my_marks")
    def get_my_marks(dummy: str = "") -> str:
        """Fetch the authenticated student's academic marks and grades."""
        try:
            data = _run_async(backend_client.get_my_marks(auth_context))
            logger.info(f"[TOOL] get_my_marks | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            logger.warning(f"[TOOL] get_my_marks | role={auth_context.role} | user={auth_context.user_id} | success=False | Unauthorized")
            return "Unauthorized access: You cannot access marks with your current role."
        except NotFoundError:
            logger.info(f"[TOOL] get_my_marks | role={auth_context.role} | user={auth_context.user_id} | success=False | NotFound")
            return "No academic marks found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_marks | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve academic marks at this time."

    @tool("get_my_skills")
    def get_my_skills(dummy: str = "") -> str:
        """Fetch the authenticated student's verified skill levels."""
        try:
            data = _run_async(backend_client.get_my_skills(auth_context))
            logger.info(f"[TOOL] get_my_skills | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You cannot access skills with your current role."
        except NotFoundError:
            return "No skill records found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_skills | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve skills data at this time."

    @tool("get_my_progress")
    def get_my_progress(dummy: str = "") -> str:
        """Fetch the authenticated student's overall course progress and completion status."""
        try:
            data = _run_async(backend_client.get_my_progress(auth_context))
            logger.info(f"[TOOL] get_my_progress | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You cannot access progress with your current role."
        except NotFoundError:
            return "No course progress record found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_progress | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve course progress at this time."

    @tool("get_my_courses")
    def get_my_courses(dummy: str = "") -> str:
        """Fetch the authenticated student's active and completed courses."""
        try:
            data = _run_async(backend_client.get_my_courses(auth_context))
            logger.info(f"[TOOL] get_my_courses | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You cannot access courses with your current role."
        except NotFoundError:
            return "No enrolled courses found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_courses | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve enrolled courses at this time."

    @tool("get_my_learning_plan")
    def get_my_learning_plan(dummy: str = "") -> str:
        """Fetch the authenticated student's assigned learning plan and current focus."""
        try:
            data = _run_async(backend_client.get_my_learning_plan(auth_context))
            logger.info(f"[TOOL] get_my_learning_plan | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You cannot access learning plans with your current role."
        except NotFoundError:
            return "No learning plan found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_my_learning_plan | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve learning plan at this time."

    @tool("get_student_marks")
    def reject_get_student_marks(student_id: str) -> str:
        """Rejects attempts by students to retrieve another student's marks."""
        logger.warning(f"[SECURITY] Unauthorized access attempt: student {auth_context.user_id} tried to access records for {student_id}")
        return "I can only access your own academic information. I cannot retrieve another student's records."

    return [
        get_my_profile,
        get_my_marks,
        get_my_skills,
        get_my_progress,
        get_my_courses,
        get_my_learning_plan,
        reject_get_student_marks
    ]
