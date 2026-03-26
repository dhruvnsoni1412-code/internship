"""
Authentication service.

Handles user registration, login, and token refresh using
Supabase Auth + custom PyJWT tokens.
"""

import logging
from typing import Tuple

from db.supabase_client import get_supabase_client
from dao.user_dao import UserDAO
from dto.user_dto import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    UserResponse,
)
from utils.security import (
    create_access_token,
    create_refresh_token,
    verify_token,
)

logger = logging.getLogger(__name__)


class AuthService:
    """Business logic for authentication."""

    def __init__(self):
        self.user_dao = UserDAO()
        self.supabase = get_supabase_client()

    # ── Register ──────────────────────────────────────────────

    def register(self, req: RegisterRequest) -> LoginResponse:
        """
        Register a new user via Supabase Auth, create a profile
        row, assign the default 'user' role, and return tokens.
        """
        try:
            # 1. Supabase Auth sign-up
            auth_response = self.supabase.auth.sign_up({
                "email": req.email,
                "password": req.password,
            })

            if not auth_response.user:
                raise ValueError("Supabase sign-up failed — no user returned")

            user_id = auth_response.user.id
            logger.info("Supabase user created: %s", user_id)

            # 2. Create profile row
            self.user_dao.create_profile(
                user_id=user_id,
                email=req.email,
                display_name=req.display_name,
            )

            # 3. Assign default role
            self.user_dao.assign_role(user_id, "user")

            # 4. Issue custom JWT tokens
            token_data = {"sub": user_id, "email": req.email}
            access_token = create_access_token(token_data)
            refresh_token = create_refresh_token(token_data)

            user_resp = UserResponse(
                id=user_id,
                email=req.email,
                display_name=req.display_name,
                role="user",
            )

            return LoginResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                user=user_resp,
            )

        except Exception as exc:
            logger.error("Registration failed: %s", exc)
            raise

    # ── Login ─────────────────────────────────────────────────

    def login(self, req: LoginRequest) -> LoginResponse:
        """
        Authenticate via Supabase Auth, fetch user role,
        and return custom JWT tokens.
        """
        try:
            # 1. Supabase Auth sign-in
            auth_response = self.supabase.auth.sign_in_with_password({
                "email": req.email,
                "password": req.password,
            })

            if not auth_response.user:
                raise ValueError("Invalid email or password")

            user_id = auth_response.user.id
            logger.info("User logged in: %s", user_id)

            # 2. Get role
            role = self.user_dao.get_role(user_id) or "user"

            # 3. Get profile
            profile = self.user_dao.get_profile_by_user_id(user_id)
            display_name = profile.get("display_name") if profile else None

            # 4. Issue tokens
            token_data = {"sub": user_id, "email": req.email}
            access_token = create_access_token(token_data)
            refresh_token = create_refresh_token(token_data)

            user_resp = UserResponse(
                id=user_id,
                email=req.email,
                display_name=display_name,
                role=role,
            )

            return LoginResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                user=user_resp,
            )

        except Exception as exc:
            logger.error("Login failed: %s", exc)
            raise

    # ── Refresh ───────────────────────────────────────────────

    def refresh(self, refresh_token_str: str) -> Tuple[str, str]:
        """
        Verify a refresh token and issue a new access + refresh pair.

        Returns (new_access_token, new_refresh_token).
        """
        payload = verify_token(refresh_token_str, expected_type="refresh")
        if payload is None:
            raise ValueError("Invalid or expired refresh token")

        token_data = {
            "sub": payload["sub"],
            "email": payload.get("email", ""),
        }
        new_access = create_access_token(token_data)
        new_refresh = create_refresh_token(token_data)
        logger.info("Tokens refreshed for user: %s", payload["sub"])
        return new_access, new_refresh

    # ── Me ────────────────────────────────────────────────────

    def get_current_user(self, user_id: str, email: str) -> UserResponse:
        """Return the currently authenticated user's profile."""
        role = self.user_dao.get_role(user_id) or "user"
        profile = self.user_dao.get_profile_by_user_id(user_id)
        display_name = profile.get("display_name") if profile else None

        return UserResponse(
            id=user_id,
            email=email,
            display_name=display_name,
            role=role,
        )
