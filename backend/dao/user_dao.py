"""
Data Access Object for user-related Supabase queries.

Operates on the `profiles` and `user_roles` tables.
"""

import logging
from typing import Optional

from db.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)


class UserDAO:
    """Encapsulates all Supabase queries for users."""

    def __init__(self):
        self.client = get_supabase_client()

    # ── Profiles ──────────────────────────────────────────────

    def get_profile_by_user_id(self, user_id: str) -> Optional[dict]:
        """Fetch a profile row by Supabase auth user ID."""
        try:
            response = (
                self.client.table("profiles")
                .select("*")
                .eq("user_id", user_id)
                .maybe_single()
                .execute()
            )
            return response.data
        except Exception as exc:
            logger.error("get_profile_by_user_id failed: %s", exc)
            raise

    def create_profile(self, user_id: str, email: str,
                       display_name: Optional[str] = None) -> dict:
        """Insert a new profile row."""
        try:
            payload = {
                "user_id": user_id,
                "email": email,
                "display_name": display_name,
            }
            response = (
                self.client.table("profiles")
                .insert(payload)
                .execute()
            )
            logger.info("Profile created for user_id=%s", user_id)
            return response.data[0] if response.data else {}
        except Exception as exc:
            logger.error("create_profile failed: %s", exc)
            raise

    # ── Roles ─────────────────────────────────────────────────

    def get_role(self, user_id: str) -> Optional[str]:
        """Return the role string for a user, or None."""
        try:
            response = (
                self.client.table("user_roles")
                .select("role")
                .eq("user_id", user_id)
                .maybe_single()
                .execute()
            )
            if response.data:
                return response.data.get("role")
            return None
        except Exception as exc:
            logger.error("get_role failed: %s", exc)
            raise

    def assign_role(self, user_id: str, role: str = "user") -> dict:
        """Insert a role assignment row."""
        try:
            response = (
                self.client.table("user_roles")
                .insert({"user_id": user_id, "role": role})
                .execute()
            )
            logger.info("Role '%s' assigned to user_id=%s", role, user_id)
            return response.data[0] if response.data else {}
        except Exception as exc:
            logger.error("assign_role failed: %s", exc)
            raise
