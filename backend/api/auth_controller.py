"""
Auth controller — bridges HTTP requests to AuthService.
"""

import logging

from fastapi import HTTPException, status

from dto.common_dto import ApiResponse
from dto.user_dto import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    TokenRefreshRequest,
    UserResponse,
)
from service.auth_service import AuthService

logger = logging.getLogger(__name__)


class AuthController:
    """Handles auth-related HTTP logic."""

    def __init__(self):
        self.service = AuthService()

    async def register(self, req: RegisterRequest) -> ApiResponse:
        """Register a new user."""
        try:
            result = self.service.register(req)
            return ApiResponse(
                success=True,
                message="Registration successful",
                data=result.model_dump(),
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            )
        except Exception as exc:
            logger.error("Registration error: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Registration failed. Please try again.",
            )

    async def login(self, req: LoginRequest) -> ApiResponse:
        """Authenticate a user and return tokens."""
        try:
            result = self.service.login(req)
            return ApiResponse(
                success=True,
                message="Login successful",
                data=result.model_dump(),
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=str(exc),
            )
        except Exception as exc:
            logger.error("Login error: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Login failed. Please try again.",
            )

    async def refresh(self, req: TokenRefreshRequest) -> ApiResponse:
        """Refresh access and refresh tokens."""
        try:
            access, refresh = self.service.refresh(req.refresh_token)
            return ApiResponse(
                success=True,
                message="Tokens refreshed",
                data={
                    "access_token": access,
                    "refresh_token": refresh,
                    "token_type": "Bearer",
                },
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=str(exc),
            )

    async def me(self, payload: dict) -> ApiResponse:
        """Return the currently authenticated user's profile."""
        try:
            user = self.service.get_current_user(
                user_id=payload["sub"],
                email=payload.get("email", ""),
            )
            return ApiResponse(
                success=True,
                message="User profile fetched",
                data=user.model_dump(),
            )
        except Exception as exc:
            logger.error("me() error: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Could not fetch user profile",
            )
