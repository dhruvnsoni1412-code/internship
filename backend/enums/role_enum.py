"""
Role enumeration matching the Supabase `app_role` custom type.
"""

from enum import Enum


class RoleEnum(str, Enum):
    """User roles mirroring the Supabase app_role enum."""

    ADMIN = "admin"
    USER = "user"
