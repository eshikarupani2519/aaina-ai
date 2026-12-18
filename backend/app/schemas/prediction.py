
from pydantic import BaseModel
from typing import Dict


class PredictionResponse(BaseModel):
    success: bool
    emotion: str
    confidence: float
    probabilities: Dict[str, float]
    message: str
