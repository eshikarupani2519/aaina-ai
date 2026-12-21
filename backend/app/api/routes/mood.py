from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.mood import (
    MoodAnalyzeRequest,
    MoodAnalyzeResponse,
    MoodConfigResponse,
    MoodCreate,
    MoodListResponse,
    MoodResponse,
    MoodUpdate,
)
from app.services import mood_Service

router = APIRouter(prefix="/moods", tags=["Mood Journal"])

@router.get("/config", response_model=MoodConfigResponse)
def get_config():
    return mood_Service.get_mood_config()

@router.post("/analyze", response_model=MoodAnalyzeResponse)
def analyze_text(payload: MoodAnalyzeRequest):
    return mood_Service.analyze_mood_text(payload.text)

@router.get("", response_model=MoodListResponse)
def list_moods(db: Session = Depends(get_db)):
    return mood_Service.get_all_moods(db)

@router.post("", response_model=MoodResponse, status_code=status.HTTP_201_CREATED)
def create_mood(payload: MoodCreate, db: Session = Depends(get_db)):
    return mood_Service.create_mood_entry(db, payload)

@router.patch("/{mood_id}", response_model=MoodResponse)
def update_mood(mood_id: int, payload: MoodUpdate, db: Session = Depends(get_db)):
    entry = mood_Service.update_mood_entry(db, mood_id, payload)
    if not entry:
        raise HTTPException(status_code=404, detail="Mood entry not found")
    return entry

@router.patch("/{mood_id}/toggle", response_model=MoodResponse)
def toggle_mood(mood_id: int, db: Session = Depends(get_db)):
    entry = mood_Service.toggle_mood_entry(db, mood_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Mood entry not found")
    return entry

@router.delete("/{mood_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mood(mood_id: int, db: Session = Depends(get_db)):
    deleted = mood_Service.delete_mood_entry(db, mood_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Mood entry not found")

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_moods(db: Session = Depends(get_db)):
    mood_Service.clear_all_mood_entries(db)