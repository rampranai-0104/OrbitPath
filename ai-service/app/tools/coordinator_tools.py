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

def get_coordinator_tools(auth_context: AuthContext):
    """
    Returns coordinator tools bound to the coordinator's AuthContext.
    All operations enforce that the role is coordinator.
    """
    
    @tool("get_students")
    def get_students(dummy: str = "") -> str:
        """Fetch a list of all students assigned to the cohort."""
        try:
            data = _run_async(backend_client.get_students(auth_context))
            logger.info(f"[TOOL] get_students | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            logger.warning(f"[TOOL] get_students | role={auth_context.role} | user={auth_context.user_id} | success=False | Unauthorized")
            return "Unauthorized access: Only coordinators are authorized to view the students list."
        except NotFoundError:
            return "No student records found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_students | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve students list at this time."

    @tool("get_student_details")
    def get_student_details(student_id: str) -> str:
        """Fetch details for a specific student by student_id."""
        try:
            data = _run_async(backend_client.get_student_details(auth_context, student_id))
            logger.info(f"[TOOL] get_student_details | role={auth_context.role} | user={auth_context.user_id} | target={student_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            logger.warning(f"[TOOL] get_student_details | role={auth_context.role} | user={auth_context.user_id} | success=False | Unauthorized")
            return "Unauthorized access: You are not authorized to view this student's details."
        except NotFoundError:
            return f"No student record found for student ID: {student_id}."
        except Exception as e:
            logger.error(f"[TOOL] get_student_details | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return f"Backend service error: Unable to retrieve details for student {student_id}."

    @tool("get_student_marks")
    def get_student_marks(student_id: str) -> str:
        """Fetch academic marks and grades for a specific student by student_id."""
        try:
            data = _run_async(backend_client.get_student_marks(auth_context, student_id))
            logger.info(f"[TOOL] get_student_marks | role={auth_context.role} | user={auth_context.user_id} | target={student_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You are not authorized to view academic marks for this student."
        except NotFoundError:
            return f"No academic marks found for student ID: {student_id}."
        except Exception as e:
            logger.error(f"[TOOL] get_student_marks | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return f"Backend service error: Unable to retrieve marks for student {student_id}."

    @tool("get_student_progress")
    def get_student_progress(student_id: str) -> str:
        """Fetch overall course progress for a specific student by student_id."""
        try:
            data = _run_async(backend_client.get_student_progress(auth_context, student_id))
            logger.info(f"[TOOL] get_student_progress | role={auth_context.role} | user={auth_context.user_id} | target={student_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: You are not authorized to view progress for this student."
        except NotFoundError:
            return f"No progress record found for student ID: {student_id}."
        except Exception as e:
            logger.error(f"[TOOL] get_student_progress | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return f"Backend service error: Unable to retrieve progress for student {student_id}."

    @tool("get_at_risk_students")
    def get_at_risk_students(dummy: str = "") -> str:
        """Fetch a list of students currently marked as at-risk."""
        try:
            data = _run_async(backend_client.get_at_risk_students(auth_context))
            logger.info(f"[TOOL] get_at_risk_students | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: Only coordinators can view at-risk students."
        except NotFoundError:
            return "No at-risk students found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_at_risk_students | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve at-risk students list at this time."

    @tool("get_support_requests")
    def get_support_requests(dummy: str = "") -> str:
        """Fetch a list of pending student support requests."""
        try:
            data = _run_async(backend_client.get_support_requests(auth_context))
            logger.info(f"[TOOL] get_support_requests | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: Only coordinators can view support requests."
        except NotFoundError:
            return "No support requests found on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_support_requests | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve support requests at this time."

    @tool("get_cohort_summary")
    def get_cohort_summary(dummy: str = "") -> str:
        """Fetch analytics and aggregated summary for the coordinator's cohort."""
        try:
            data = _run_async(backend_client.get_cohort_summary(auth_context))
            logger.info(f"[TOOL] get_cohort_summary | role={auth_context.role} | user={auth_context.user_id} | success=True")
            return json.dumps(data)
        except UnauthorizedError:
            return "Unauthorized access: Only coordinators can view cohort summaries."
        except NotFoundError:
            return "No cohort summary available on the platform."
        except Exception as e:
            logger.error(f"[TOOL] get_cohort_summary | role={auth_context.role} | user={auth_context.user_id} | success=False | error={str(e)}")
            return "Backend service error: Unable to retrieve cohort summary at this time."

    return [
        get_students,
        get_student_details,
        get_student_marks,
        get_student_progress,
        get_at_risk_students,
        get_support_requests,
        get_cohort_summary
    ]
