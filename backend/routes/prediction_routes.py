from fastapi import APIRouter
from api.prediction_controller import PredictionController
from dto.prediction_dto import AnalysisRequest, AnalysisResponse
from dto.common_dto import ApiResponse

router = APIRouter(prefix="/api/v1", tags=["Prediction"])
controller = PredictionController()

@router.post("/analyze-face", response_model=ApiResponse[AnalysisResponse])
async def analyze_face(req: AnalysisRequest):
    """Analyze a face image and return recommendations."""
    return await controller.analyze_face(req)
