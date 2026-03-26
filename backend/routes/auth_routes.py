"""
Authentication routes — /api/v1/auth

Public endpoints:
    POST /register
    POST /login
    POST /refresh

Protected endpoints:
    GET  /me          (login_required)
"""

from fastapi import APIRouter, Depends

from api.auth_controller import AuthController
from dto.user_dto import LoginRequest, RegisterRequest, TokenRefreshRequest
from utils.dependencies import login_required

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])
controller = AuthController()


@router.post("/register")
async def register(req: RegisterRequest):
    """Register a new user account."""
    return await controller.register(req)


@router.post("/login")
async def login(req: LoginRequest):
    """Authenticate and receive JWT tokens."""
    return await controller.login(req)


@router.post("/refresh")
async def refresh(req: TokenRefreshRequest):
    """Refresh access and refresh tokens."""
    return await controller.refresh(req)


@router.get("/me")
async def me(payload: dict = Depends(login_required)):
    """Get the current user's profile (requires valid access token)."""
    return await controller.me(payload)
