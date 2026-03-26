from pydantic import BaseModel
from typing import List, Optional

class AnalysisRequest(BaseModel):
    imageBase64: str
    user_id: Optional[str] = None

class RecommendedJewellery(BaseModel):
    id: Optional[str] = None
    name: str
    type: str
    reason: str
    image_url: Optional[str] = None

class AnalysisResponse(BaseModel):
    face_shape: str
    skin_tone: str
    predicted_age: str
    predicted_gender: str
    best_metals: List[str]
    best_stones: List[str]
    recommended_jewellery: List[RecommendedJewellery]
