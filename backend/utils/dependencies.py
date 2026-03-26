"""
FastAPI dependency functions for authentication and authorisation.

Usage in routes:

    @router.get("/protected")
    def protected(user=Depends(login_required)):
        ...

    @router.get("/admin-only")
    def admin_only(user=Depends(role_required("admin"))):
        ...
"""

import logging
from typing import Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from utils.security import verify_token
from dao.user_dao import UserDAO

logger = logging.getLogger(__name__)

_bearer_scheme = HTTPBearer()


async def login_required(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer_scheme),
) -> dict:
    """
    Validate the Bearer token and return the decoded payload.

    Raises 401 if the token is missing, expired, or invalid.
    """
    token = credentials.credentials
    payload = verify_token(token, expected_type="access")
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload


def role_required(required_role: str) -> Callable:
    """
    Factory that returns a dependency checking the caller's role.

    Usage:
        @router.get("/admin")
        def admin_endpoint(user=Depends(role_required("admin"))):
            ...
    """

    async def _check_role(
        payload: dict = Depends(login_required),
    ) -> dict:
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token missing subject claim",
            )

        user_dao = UserDAO()
        role = user_dao.get_role(user_id)

        if role != required_role:
            logger.warning(
                "Access denied: user=%s has role=%s, required=%s",
                user_id, role, required_role,
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {required_role}",
            )

        payload["role"] = role
        return payload

    return _check_role
