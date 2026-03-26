"""
Category controller — bridges HTTP requests to CategoryService.
"""

import logging

from fastapi import HTTPException, status

from dto.category_dto import CategoryCreate, CategoryUpdate
from dto.common_dto import ApiResponse
from service.category_service import CategoryService

logger = logging.getLogger(__name__)


class CategoryController:
    """Handles category-related HTTP logic."""

    def __init__(self):
        self.service = CategoryService()

    async def create(self, payload: CategoryCreate) -> ApiResponse:
        """Create a new category."""
        try:
            result = self.service.create_category(payload)
            return ApiResponse(
                success=True,
                message="Category created successfully",
                data=result.model_dump(),
            )
        except Exception as exc:
            logger.error("Category create error: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create category",
            )

    async def get_one(self, category_id: str) -> ApiResponse:
        """Fetch a single category by ID."""
        result = self.service.get_category(category_id)
        if result is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )
        return ApiResponse(
            success=True,
            message="Category fetched",
            data=result.model_dump(),
        )

    async def list_all(self, active_only: bool = False) -> ApiResponse:
        """List all categories."""
        results = self.service.list_categories(active_only=active_only)
        return ApiResponse(
            success=True,
            message=f"{len(results)} categories found",
            data=[r.model_dump() for r in results],
        )

    async def update(
        self, category_id: str, payload: CategoryUpdate
    ) -> ApiResponse:
        """Update an existing category."""
        result = self.service.update_category(category_id, payload)
        if result is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )
        return ApiResponse(
            success=True,
            message="Category updated successfully",
            data=result.model_dump(),
        )

    async def delete(self, category_id: str) -> ApiResponse:
        """Delete a category by ID."""
        deleted = self.service.delete_category(category_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )
        return ApiResponse(
            success=True,
            message="Category deleted successfully",
        )
