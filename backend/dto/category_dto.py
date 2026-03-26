"""
Pydantic schemas (DTOs) for category CRUD endpoints.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ── Request DTOs ──────────────────────────────────────────────


class CategoryCreate(BaseModel):
    """Payload for POST /api/v1/categories."""

    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    is_active: bool = True


class CategoryUpdate(BaseModel):
    """Payload for PUT /api/v1/categories/{id}."""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    is_active: Optional[bool] = None


# ── Response DTOs ─────────────────────────────────────────────


class CategoryResponse(BaseModel):
    """Single category returned by the API."""

    id: str
    name: str
    description: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
