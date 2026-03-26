import logging
from typing import List
from db.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)

class FavouriteDAO:
    """Encapsulates all Supabase queries for user favourite jewellery."""

    def __init__(self):
        self.client = get_supabase_client()

    def get_user_favourites(self, user_id: str) -> List[dict]:
        """Fetch all favourites for a specific user, joining with jewellery item details."""
        try:
            response = (
                self.client.table("favourites")
                .select("jewellery_id, created_at, jewellery_items(*, categories(name))")
                .eq("user_id", user_id)
                .order("created_at", desc=True)
                .execute()
            )
            return response.data
        except Exception as exc:
            logger.error(f"FavouriteDAO.get_user_favourites failed: {exc}")
            raise

    def add_favourite(self, user_id: str, jewellery_id: str) -> dict:
        """Add a jewellery item to the user's favourites."""
        try:
            response = (
                self.client.table("favourites")
                .insert({"user_id": user_id, "jewellery_id": jewellery_id})
                .execute()
            )
            return response.data[0] if response.data else {}
        except Exception as exc:
            logger.error(f"FavouriteDAO.add_favourite failed: {exc}")
            raise

    def remove_favourite(self, user_id: str, jewellery_id: str) -> None:
        """Remove a jewellery item from the user's favourites."""
        try:
            self.client.table("favourites").delete().eq("user_id", user_id).eq("jewellery_id", jewellery_id).execute()
        except Exception as exc:
            logger.error(f"FavouriteDAO.remove_favourite failed: {exc}")
            raise
