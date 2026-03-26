from fastapi import HTTPException
from dto.prediction_dto import AnalysisRequest, AnalysisResponse
from dto.common_dto import ApiResponse
from service.prediction_service import PredictionService
import logging

logger = logging.getLogger(__name__)

class PredictionController:
    def __init__(self):
        self.service = PredictionService()

    async def analyze_face(self, req: AnalysisRequest) -> AnalysisResponse:
        """Handle face analysis request."""
        try:
            # Decode image
            image = self.service.decode_image(req.imageBase64)
            
            # Run analysis
            result = self.service.analyze_face(image)
            
            # Construct and return response
            analysis_data = AnalysisResponse(**result)
            return ApiResponse(
                success=True,
                message="Face analysis completed successfully",
                data=analysis_data
            )
            
        except HTTPException:
            # Re-raise HTTPExceptions so they aren't caught by the general Exception block
            raise
        except ValueError as e:
            logger.warning(f"Analysis error: {str(e)}")
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            import traceback
            logger.error(f"Unexpected error in analyze_face: {str(e)}")
            logger.error(traceback.format_exc())
            raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")
