"""
Category service — business logic for category CRUD.
"""

import logging
from typing import List, Optional

from dao.category_dao import CategoryDAO
from dto.category_dto import CategoryCreate, CategoryResponse, CategoryUpdate

logger = logging.getLogger(__name__)


class CategoryService:
    """Orchestrates category operations between controller and DAO."""

    def __init__(self):
        self.dao = CategoryDAO()

    def create_category(self, payload: CategoryCreate) -> CategoryResponse:
        """Create a new category and return the response DTO."""
        row = self.dao.create(
            name=payload.name,
            description=payload.description,
            is_active=payload.is_active,
        )
        return CategoryResponse(**row)

    def get_category(self, category_id: str) -> Optional[CategoryResponse]:
        """Fetch a single category by ID."""
        row = self.dao.get_by_id(category_id)
        if row is None:
            return None
        return CategoryResponse(**row)

    def list_categories(
        self, active_only: bool = False
    ) -> List[CategoryResponse]:
        """Return all categories (optionally only active ones)."""
        rows = self.dao.list_all(active_only=active_only)
        return [CategoryResponse(**r) for r in rows]

    def update_category(
        self, category_id: str, payload: CategoryUpdate
    ) -> Optional[CategoryResponse]:
        """Update a category. Returns None if not found."""
        updates = payload.model_dump(exclude_unset=True)
        if not updates:
            logger.warning("update_category called with no changes")
            return self.get_category(category_id)

        row = self.dao.update(category_id, updates)
        if row is None:
            return None
        return CategoryResponse(**row)

    def delete_category(self, category_id: str) -> bool:
        """Delete a category. Returns True if deleted."""
        return self.dao.delete(category_id)
