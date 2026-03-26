"""
Recommendation controller — bridges HTTP requests to RecommendationService.
"""

import logging
from fastapi import HTTPException, status
from service.recommendation_service import RecommendationService
from dto.common_dto import ApiResponse

logger = logging.getLogger(__name__)

class RecommendationController:
    """Handles jewellery recommendation HTTP logic."""

    def __init__(self):
        self.service = RecommendationService()

    async def get_recommendations(self, face_shape: str, skin_tone: str, gender: str) -> ApiResponse:
        """Fetch recommendations based on user attributes."""
        try:
            result = self.service.get_recommendations(face_shape, skin_tone, gender)
            return ApiResponse(
                success=True,
                message="Recommendations fetched successfully",
                data=result
            )
        except Exception as exc:
            logger.error(f"RecommendationController.get_recommendations error: {exc}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to fetch recommendations"
            )
