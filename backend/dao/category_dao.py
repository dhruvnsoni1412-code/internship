"""
Data Access Object for category-related Supabase queries.

Operates on the `categories` table.
"""

import logging
from typing import List, Optional

from db.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)


class CategoryDAO:
    """Encapsulates all Supabase queries for categories."""

    TABLE = "categories"

    def __init__(self):
        self.client = get_supabase_client()

    def create(self, name: str, description: Optional[str] = None,
               is_active: bool = True) -> dict:
        """Insert a new category."""
        try:
            payload = {
                "name": name,
                "description": description,
                "is_active": is_active,
            }
            response = (
                self.client.table(self.TABLE)
                .insert(payload)
                .execute()
            )
            logger.info("Category created: %s", name)
            return response.data[0] if response.data else {}
        except Exception as exc:
            logger.error("CategoryDAO.create failed: %s", exc)
            raise

    def get_by_id(self, category_id: str) -> Optional[dict]:
        """Fetch a single category by its UUID."""
        try:
            response = (
                self.client.table(self.TABLE)
                .select("*")
                .eq("id", category_id)
                .maybe_single()
                .execute()
            )
            return response.data
        except Exception as exc:
            logger.error("CategoryDAO.get_by_id failed: %s", exc)
            raise

    def list_all(self, active_only: bool = False) -> List[dict]:
        """Return all categories, optionally filtered to active ones."""
        try:
            query = self.client.table(self.TABLE).select("*")
            if active_only:
                query = query.eq("is_active", True)
            response = query.order("created_at", desc=True).execute()
            return response.data or []
        except Exception as exc:
            logger.error("CategoryDAO.list_all failed: %s", exc)
            raise

    def update(self, category_id: str, updates: dict) -> Optional[dict]:
        """Update a category row. `updates` should be a dict of columns."""
        try:
            response = (
                self.client.table(self.TABLE)
                .update(updates)
                .eq("id", category_id)
                .execute()
            )
            if response.data:
                logger.info("Category updated: %s", category_id)
                return response.data[0]
            return None
        except Exception as exc:
            logger.error("CategoryDAO.update failed: %s", exc)
            raise

    def delete(self, category_id: str) -> bool:
        """Delete a category by ID. Returns True if successful."""
        try:
            response = (
                self.client.table(self.TABLE)
                .delete()
                .eq("id", category_id)
                .execute()
            )
            deleted = bool(response.data)
            if deleted:
                logger.info("Category deleted: %s", category_id)
            return deleted
        except Exception as exc:
            logger.error("CategoryDAO.delete failed: %s", exc)
            raise
