"""
Data Access Object for jewellery-related Supabase queries.
"""

import logging
from typing import List, Optional
from db.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)

class JewelleryDAO:
    """Encapsulates all Supabase queries for jewellery items."""

    def __init__(self):
        self.client = get_supabase_client()

    def get_all(self, category_id: Optional[str] = None) -> List[dict]:
        """Fetch all jewellery items, optionally filtered by category."""
        try:
            query = self.client.table("jewellery_items").select("*, categories(name)")
            if category_id:
                query = query.eq("category_id", category_id)
            
            response = query.execute()
            return response.data
        except Exception as exc:
            logger.error(f"JewelleryDAO.get_all failed: {exc}")
            raise

    def get_by_id(self, item_id: str) -> Optional[dict]:
        """Fetch a single jewellery item by ID."""
        try:
            response = (
                self.client.table("jewellery_items")
                .select("*, categories(name)")
                .eq("id", item_id)
                .maybe_single()
                .execute()
            )
            return response.data
        except Exception as exc:
            logger.error(f"JewelleryDAO.get_by_id failed: {exc}")
            raise

    def get_featured(self, limit: int = 5) -> List[dict]:
        """Fetch featured jewellery items for the home page."""
        try:
            response = (
                self.client.table("jewellery_items")
                .select("*, categories(name)")
                .limit(limit)
                .execute()
            )
            return response.data
        except Exception as exc:
            logger.error(f"JewelleryDAO.get_featured failed: {exc}")
            raise

    def create(self, item_data: dict) -> dict:
        """Create a new jewellery item."""
        try:
            response = self.client.table("jewellery_items").insert(item_data).execute()
            return response.data[0] if response.data else {}
        except Exception as exc:
            logger.error(f"JewelleryDAO.create failed: {exc}")
            raise
