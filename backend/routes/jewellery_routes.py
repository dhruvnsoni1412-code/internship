"""
Jewellery routes — /api/v1/jewellery
"""

from fastapi import APIRouter, Query
from typing import Optional
from api.recommendation_controller import RecommendationController
from dao.jewellery_dao import JewelleryDAO
from dto.common_dto import ApiResponse

router = APIRouter(prefix="/api/v1/jewellery", tags=["Jewellery"])
recommendation_controller = RecommendationController()
jewellery_dao = JewelleryDAO()

@router.get("/")
async def get_all_jewellery(category_id: Optional[str] = Query(None)):
    """Fetch all jewellery items, optionally filtered by category."""
    items = jewellery_dao.get_all(category_id)
    return ApiResponse(success=True, message="Items fetched", data=items)

@router.get("/featured")
async def get_featured_jewellery(limit: int = 5):
    """Fetch featured jewellery items for the home page."""
    items = jewellery_dao.get_featured(limit)
    return ApiResponse(success=True, message="Featured items fetched", data=items)

@router.get("/recommendations")
async def get_recommendations(
    face_shape: str, 
    skin_tone: str, 
    gender: str = "Female"
):
    """Fetch recommendations based on attributes."""
    return await recommendation_controller.get_recommendations(face_shape, skin_tone, gender)
