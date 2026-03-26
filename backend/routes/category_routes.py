"""
Category routes — /api/v1/categories

All endpoints require authentication (login_required).
Create, update, and delete additionally require admin role.
"""

from fastapi import APIRouter, Depends, Query

from api.category_controller import CategoryController
from dto.category_dto import CategoryCreate, CategoryUpdate
from utils.dependencies import login_required, role_required

router = APIRouter(prefix="/api/v1/categories", tags=["Categories"])
controller = CategoryController()


@router.get("")
async def list_categories(
    active_only: bool = Query(False, description="Filter to active only"),
    _user: dict = Depends(login_required),
):
    """List all categories (authenticated users)."""
    return await controller.list_all(active_only=active_only)


@router.get("/{category_id}")
async def get_category(
    category_id: str,
    _user: dict = Depends(login_required),
):
    """Get a single category by ID (authenticated users)."""
    return await controller.get_one(category_id)


@router.post("")
async def create_category(
    payload: CategoryCreate,
    _user: dict = Depends(role_required("admin")),
):
    """Create a new category (admin only)."""
    return await controller.create(payload)


@router.put("/{category_id}")
async def update_category(
    category_id: str,
    payload: CategoryUpdate,
    _user: dict = Depends(role_required("admin")),
):
    """Update a category (admin only)."""
    return await controller.update(category_id, payload)


@router.delete("/{category_id}")
async def delete_category(
    category_id: str,
    _user: dict = Depends(role_required("admin")),
):
    """Delete a category (admin only)."""
    return await controller.delete(category_id)
