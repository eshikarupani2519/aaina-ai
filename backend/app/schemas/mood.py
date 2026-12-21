from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field

class MoodCreate(BaseModel):
    reflection: str = Field(..., min_length=1)
    aura_tag: str = Field(..., alias="auraTag")
    priority: str = "Normal"

    class Config:
        populate_by_name = True

class MoodUpdate(BaseModel):
    reflection: Optional[str] = None
    aura_tag: Optional[str] = Field(None, alias="auraTag")
    priority: Optional[str] = None
    is_completed: Optional[bool] = None

    class Config:
        populate_by_name = True

class MoodResponse(BaseModel):
    id: int
    reflection: str
    aura_tag: str
    priority: str
    is_completed: bool
    sentiment: Optional[str] = "Neutral"
    sentiment_score: int = 0
    word_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True

class MoodStatsResponse(BaseModel):
    open_tasks: int
    resolved_tasks: int

class MoodListResponse(BaseModel):
    items: List[MoodResponse]
    stats: MoodStatsResponse

class MoodAnalyzeRequest(BaseModel):
    text: str

class MoodAnalyzeResponse(BaseModel):
    word_count: int
    sentiment: str
    sentiment_score: int
    keywords: List[str]
    suggested_tag: Optional[str] = None

class AuraTagMeta(BaseModel):
    name: str
    tone: str

class PriorityMeta(BaseModel):
    name: str
    tone: str

class MoodConfigResponse(BaseModel):
    aura_tags: List[AuraTagMeta]
    priorities: List[PriorityMeta]