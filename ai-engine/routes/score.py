"""
Scoring API Routes

Endpoints for risk scoring and explanations
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict
from scorers.risk_engine import RiskEngine
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Request Models
class RiskScoreRequest(BaseModel):
    anomalies: Optional[List[Dict]] = []
    coordination_metrics: Optional[Dict] = {}
    entity_profiles: Optional[List[Dict]] = []
    historical_data: Optional[List[Dict]] = []


@router.post("/risk")
async def calculate_risk_score(request: RiskScoreRequest):
    """
    Calculate composite risk score from multiple signals
    """
    try:
        # Initialize risk engine
        engine = RiskEngine()
        
        # Calculate risk
        signals = {
            'anomalies': request.anomalies,
            'coordination_metrics': request.coordination_metrics,
            'entity_profiles': request.entity_profiles,
            'historical_data': request.historical_data,
        }
        
        result = engine.calculate_risk_score(signals)
        
        return result
        
    except Exception as e:
        logger.error(f"Error calculating risk score: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/explain/{incident_id}")
async def get_explanation(incident_id: str):
    """
    Get detailed explanation for an incident
    (Placeholder - would typically fetch from database)
    """
    try:
        # In production, fetch incident from database and generate explanation
        return {
            'incident_id': incident_id,
            'explanation': 'Detailed explanation generation not yet implemented',
            'status': 'placeholder',
        }
        
    except Exception as e:
        logger.error(f"Error generating explanation: {e}")
        raise HTTPException(status_code=500, detail=str(e))
