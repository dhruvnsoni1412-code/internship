"""
Recommendation service — business logic for jewellery suggestions.
"""

import logging
from typing import List
from dao.jewellery_dao import JewelleryDAO

logger = logging.getLogger(__name__)

class RecommendationService:
    """Business logic for recommending jewellery based on face shapes/skin tones."""

    def __init__(self):
        self.jewellery_dao = JewelleryDAO()

    def get_recommendations(self, face_shape: str, skin_tone: str, gender: str) -> List[dict]:
        """
        Suggest jewellery based on detected attributes.
        This is a placeholder for actual recommendation logic.
        For now, it filters jewellery that 'reason' field mentions the face shape.
        """
        try:
            # 1. Fetch all active jewellery
            all_items = self.jewellery_dao.get_all()
            
            # 2. Simple filtering logic (case insensitive search in reason)
            recommendations = []
            # Normalize gender for matching; default to female if not provided
            filter_gender = gender.lower() if gender else "female"
            
            for item in all_items:
                # 1. Filter by gender
                item_gender = (item.get("gender") or "female").lower()
                if item_gender != filter_gender:
                    continue
                
                # 2. Filter by face shape in reason
                reason = item.get("reason", "").lower()
                if face_shape.lower() in reason:
                    recommendations.append(item)
            
            # 3. If no specific matches, return some default featured ones
            if not recommendations:
                recommendations = self.jewellery_dao.get_featured(limit=3)
                
            return recommendations
        except Exception as exc:
            logger.error(f"RecommendationService.get_recommendations failed: {exc}")
            raise
