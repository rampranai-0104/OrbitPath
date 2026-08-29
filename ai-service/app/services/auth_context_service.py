from typing import Optional
from pydantic import BaseModel

class AuthContext(BaseModel):
    """
    Represents the authenticated context for the current request.
    In the future, this will be populated from a validated JWT token.
    For now, it acts as the interface boundary between request and tools.
    """
    user_id: str
    role: str
    access_token: Optional[str] = None

def get_auth_context(user_id: str, role: str, access_token: Optional[str] = None) -> AuthContext:
    """
    Creates an AuthContext. This centralizes the creation so that when
    JWT extraction is added, the logic is updated here.
    """
    return AuthContext(
        user_id=user_id,
        role=role.strip().lower(),
        access_token=access_token
    )
