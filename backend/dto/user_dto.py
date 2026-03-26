"""
Pydantic schemas (DTOs) for authentication and user endpoints.
"""

from typing import Optional

from pydantic import BaseModel, EmailStr, Field


# ── Request DTOs ──────────────────────────────────────────────


class RegisterRequest(BaseModel):
    """Payload for POST /api/v1/auth/register."""

    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    display_name: Optional[str] = Field(None, max_length=100)


class LoginRequest(BaseModel):
    """Payload for POST /api/v1/auth/login."""

    email: EmailStr
    password: str = Field(..., min_length=1)


class TokenRefreshRequest(BaseModel):
    """Payload for POST /api/v1/auth/refresh."""

    refresh_token: str


# ── Response DTOs ─────────────────────────────────────────────


class UserResponse(BaseModel):
    """Public-safe user representation."""

    id: str
    email: str
    display_name: Optional[str] = None
    role: str = "user"


class LoginResponse(BaseModel):
    """Returned after successful login."""

    access_token: str
    refresh_token: str
    token_type: str = "Bearer"
    user: UserResponse
