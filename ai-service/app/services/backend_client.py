import os
from typing import Dict, Any, List, Optional
import httpx
from app.utils.logger import logger
from app.services.auth_context_service import AuthContext

from app.mock_data.students import MOCK_STUDENTS
from app.mock_data.marks import MOCK_MARKS
from app.mock_data.skills import MOCK_SKILLS
from app.mock_data.progress import MOCK_PROGRESS
from app.mock_data.support_requests import (
    MOCK_SUPPORT_REQUESTS,
    MOCK_AT_RISK_STUDENTS,
    MOCK_COHORT_SUMMARY
)

class BackendError(Exception):
    pass

class UnauthorizedError(BackendError):
    pass

class NotFoundError(BackendError):
    pass


class BackendClient:
    """
    Client for interacting with the core Node.js backend.
    Can operate in MOCK MODE or REAL MODE based on USE_MOCK_BACKEND env var.
    """
    def __init__(self):
        self.use_mock = os.getenv("USE_MOCK_BACKEND", "true").lower() == "true"
        self.base_url = os.getenv("BACKEND_BASE_URL", "http://localhost:5000").rstrip("/")
    
    async def _make_request(self, method: str, endpoint: str, auth_context: AuthContext, **kwargs) -> Any:
        """Helper to make HTTP calls to real backend."""
        url = f"{self.base_url}{endpoint}"
        headers = {}
        if auth_context.access_token:
            headers["Authorization"] = f"Bearer {auth_context.access_token}"
        else:
            # Fallback for development if real backend allows it, though real backend should expect JWT.
            headers["X-User-Id"] = auth_context.user_id
            headers["X-User-Role"] = auth_context.role

        try:
            async with httpx.AsyncClient() as client:
                response = await client.request(method, url, headers=headers, **kwargs)
                if response.status_code == 401 or response.status_code == 403:
                    raise UnauthorizedError("Access is not authorized.")
                if response.status_code == 404:
                    raise NotFoundError("Data not found.")
                response.raise_for_status()
                return response.json()
        except httpx.RequestError as e:
            logger.error(f"Backend connection error: {str(e)}")
            raise BackendError("Unable to connect to the backend service.")
        except httpx.HTTPStatusError as e:
            logger.error(f"Backend HTTP error {e.response.status_code}: {e.response.text}")
            raise BackendError(f"Backend returned an error: {e.response.status_code}")

    # =========================================================================
    # STUDENT METHODS (Strictly scoped to auth.user_id)
    # =========================================================================

    async def get_my_profile(self, auth: AuthContext) -> Dict[str, Any]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_STUDENTS.get(auth.user_id)
            if not data:
                raise NotFoundError("Profile not found.")
            return data
        return await self._make_request("GET", "/api/students/me", auth)

    async def get_my_marks(self, auth: AuthContext) -> List[Dict[str, Any]]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_MARKS.get(auth.user_id)
            if data is None:
                raise NotFoundError("Marks not found.")
            return data
        return await self._make_request("GET", "/api/academics/me", auth)

    async def get_my_skills(self, auth: AuthContext) -> Dict[str, Any]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_SKILLS.get(auth.user_id)
            if data is None:
                raise NotFoundError("Skills not found.")
            return data
        return {
            "success": False,
            "error": "NOT_IMPLEMENTED",
            "message": "This data is not currently available from the backend."
        }

    async def get_my_progress(self, auth: AuthContext) -> Dict[str, Any]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_PROGRESS.get(auth.user_id)
            if data is None:
                raise NotFoundError("Progress not found.")
            return data
        return await self._make_request("GET", "/api/students/me/data", auth)

    async def get_my_courses(self, auth: AuthContext) -> List[str]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_PROGRESS.get(auth.user_id)
            if data is None:
                raise NotFoundError("Courses not found.")
            return data.get("active_courses", []) + data.get("completed_courses", [])
        return {
            "success": False,
            "error": "NOT_IMPLEMENTED",
            "message": "This data is not currently available from the backend."
        }

    async def get_my_learning_plan(self, auth: AuthContext) -> Dict[str, Any]:
        if auth.role not in ["student", "coordinator"]:
            raise UnauthorizedError("Invalid role access.")
        if self.use_mock:
            data = MOCK_STUDENTS.get(auth.user_id)
            if not data or "learning_plan" not in data:
                raise NotFoundError("Learning plan not found.")
            return data["learning_plan"]
        return {
            "success": False,
            "error": "NOT_IMPLEMENTED",
            "message": "This data is not currently available from the backend."
        }

    # =========================================================================
    # COORDINATOR METHODS (Strictly require coordinator role)
    # =========================================================================

    def _verify_coordinator_role(self, auth: AuthContext):
        if auth.role != "coordinator":
            raise UnauthorizedError("Unauthorized: Only coordinators can access this resource.")

    async def get_students(self, auth: AuthContext) -> List[Dict[str, Any]]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            return list(MOCK_STUDENTS.values())
        return await self._make_request("GET", "/api/coordinator/students", auth)

    async def get_student_details(self, auth: AuthContext, student_id: str) -> Dict[str, Any]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            data = MOCK_STUDENTS.get(student_id)
            if not data:
                raise NotFoundError("Student not found.")
            return data
        return await self._make_request("GET", f"/api/coordinator/students/{student_id}", auth)

    async def get_student_marks(self, auth: AuthContext, student_id: str) -> List[Dict[str, Any]]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            data = MOCK_MARKS.get(student_id)
            if data is None:
                raise NotFoundError("Marks not found.")
            return data
        return await self._make_request("GET", f"/api/performance/student/{student_id}", auth)

    async def get_student_progress(self, auth: AuthContext, student_id: str) -> Dict[str, Any]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            data = MOCK_PROGRESS.get(student_id)
            if data is None:
                raise NotFoundError("Progress not found.")
            return data
        return await self._make_request("GET", f"/api/performance/student/{student_id}", auth)

    async def get_at_risk_students(self, auth: AuthContext) -> List[Dict[str, Any]]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            return MOCK_AT_RISK_STUDENTS
        return await self._make_request("GET", "/api/coordinator/students?riskLevel=HIGH", auth)

    async def get_support_requests(self, auth: AuthContext) -> List[Dict[str, Any]]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            return MOCK_SUPPORT_REQUESTS
        return await self._make_request("GET", "/api/support-requests", auth)

    async def get_cohort_summary(self, auth: AuthContext) -> Dict[str, Any]:
        self._verify_coordinator_role(auth)
        if self.use_mock:
            return MOCK_COHORT_SUMMARY
        return await self._make_request("GET", "/api/courses/cohort-summary", auth)

# Singleton instance
backend_client = BackendClient()
