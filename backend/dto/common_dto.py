"""
Generic API response wrapper used across all endpoints.
"""

from typing import Any, Generic, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """Standardised JSON envelope for every API response."""

    success: bool
    message: str
    data: Optional[T] = None
    errors: Optional[Any] = None
