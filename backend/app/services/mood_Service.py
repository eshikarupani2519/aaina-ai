import re
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from app.db.models import MoodEntry
from app.schemas.mood import MoodCreate, MoodUpdate

AURA_TAGS_META = [
    {"name": "Inspired", "tone": "bg-amber-50 border-amber-200 text-amber-700"},
    {"name": "Calm", "tone": "bg-teal-50 border-teal-200 text-teal-700"},
    {"name": "Overwhelmed", "tone": "bg-rose-50 border-rose-200 text-rose-700"},
    {"name": "Anxious", "tone": "bg-orange-50 border-orange-200 text-orange-700"},
    {"name": "Tired", "tone": "bg-slate-100 border-slate-200 text-slate-600"},
    {"name": "Focused", "tone": "bg-sky-50 border-sky-200 text-sky-700"},
]

PRIORITIES_META = [
    {"name": "Normal", "tone": "bg-slate-100 text-slate-500"},
    {"name": "High", "tone": "bg-rose-50 text-rose-600"},
    {"name": "Low", "tone": "bg-sky-50 text-sky-600"},
]

POSITIVE_WORDS = {
    "calm", "happy", "grateful", "peaceful", "hopeful", "joy", "good",
    "better", "relaxed", "content", "excited", "proud", "inspired", "clear",
}

NEGATIVE_WORDS = {
    "anxious", "tired", "overwhelmed", "sad", "stressed", "worried", "afraid",
    "lonely", "angry", "frustrated", "exhausted", "heavy", "numb", "stuck",
}

def get_mood_config() -> Dict:
    return {
        "aura_tags": AURA_TAGS_META,
        "priorities": PRIORITIES_META,
    }

def suggest_aura_tag(text: str) -> Optional[str]:
    lower = (text or "").lower()
    if re.search(r"calm|peace|rest|breath", lower):
        return "Calm"
    if re.search(r"idea|inspired|create|excited", lower):
        return "Inspired"
    if re.search(r"focus|work|deep|study", lower):
        return "Focused"
    if re.search(r"anx|worry|panic|nervous", lower):
        return "Anxious"
    if re.search(r"overwhelm|too much|pressure", lower):
        return "Overwhelmed"
    if re.search(r"tired|exhaust|sleep|drain", lower):
        return "Tired"
    return None

def analyze_mood_text(text: str) -> Dict:
    trimmed = (text or "").strip()
    if not trimmed:
        return {
            "word_count": 0,
            "sentiment": "Neutral",
            "sentiment_score": 0,
            "keywords": [],
            "suggested_tag": None,
        }

    words = re.findall(r"[a-z']+", trimmed.lower())
    score = 0
    hits = []
    for word in words:
        if word in POSITIVE_WORDS:
            score += 1
            hits.append(word)
        elif word in NEGATIVE_WORDS:
            score -= 1
            hits.append(word)

    normalized = max(-1.0, min(1.0, score / max(3, len(hits) * 2)))
    sentiment = (
        "Positive" if normalized > 0.15 else "Negative" if normalized < -0.15 else "Neutral"
    )

    return {
        "word_count": len(words),
        "sentiment": sentiment,
        "sentiment_score": round(abs(normalized) * 100),
        "keywords": list(dict.fromkeys(hits))[:5],
        "suggested_tag": suggest_aura_tag(trimmed),
    }

def get_all_moods(db: Session):
    entries = db.query(MoodEntry).order_by(MoodEntry.created_at.desc()).all()
    open_tasks = sum(1 for e in entries if not e.is_completed)
    resolved_tasks = sum(1 for e in entries if e.is_completed)
    return {
        "items": entries,
        "stats": {
            "open_tasks": open_tasks,
            "resolved_tasks": resolved_tasks,
        },
    }

def create_mood_entry(db: Session, payload: MoodCreate) -> MoodEntry:
    analysis = analyze_mood_text(payload.reflection)
    entry = MoodEntry(
        reflection=payload.reflection.strip(),
        aura_tag=payload.aura_tag,
        priority=payload.priority,
        sentiment=analysis["sentiment"],
        sentiment_score=analysis["sentiment_score"],
        word_count=analysis["word_count"],
        is_completed=False,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

def update_mood_entry(db: Session, mood_id: int, payload: MoodUpdate) -> Optional[MoodEntry]:
    entry = db.query(MoodEntry).filter(MoodEntry.id == mood_id).first()
    if not entry:
        return None
    if payload.reflection is not None:
        entry.reflection = payload.reflection.strip()
        analysis = analyze_mood_text(entry.reflection)
        entry.sentiment = analysis["sentiment"]
        entry.sentiment_score = analysis["sentiment_score"]
        entry.word_count = analysis["word_count"]
    if payload.aura_tag is not None:
        entry.aura_tag = payload.aura_tag
    if payload.priority is not None:
        entry.priority = payload.priority
    if payload.is_completed is not None:
        entry.is_completed = payload.is_completed
    db.commit()
    db.refresh(entry)
    return entry

def toggle_mood_entry(db: Session, mood_id: int) -> Optional[MoodEntry]:
    entry = db.query(MoodEntry).filter(MoodEntry.id == mood_id).first()
    if not entry:
        return None
    entry.is_completed = not entry.is_completed
    db.commit()
    db.refresh(entry)
    return entry

def delete_mood_entry(db: Session, mood_id: int) -> bool:
    entry = db.query(MoodEntry).filter(MoodEntry.id == mood_id).first()
    if not entry:
        return False
    db.delete(entry)
    db.commit()
    return True

def clear_all_mood_entries(db: Session) -> None:
    db.query(MoodEntry).delete()
    db.commit()