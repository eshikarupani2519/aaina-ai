
from sqlalchemy import Column, Integer, String, DateTime,Text,Boolean
from sqlalchemy.sql import func
from datetime import datetime
from app.db.database import Base


class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(String(255), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

class MoodEntry(Base):
    __tablename__ = "mood_entries"

    id = Column(Integer, primary_key=True, index=True)
    reflection = Column(Text, nullable=False)
    aura_tag = Column(String(50), nullable=False, default="Calm")
    priority = Column(String(20), nullable=False, default="Normal")
    is_completed = Column(Boolean, default=False, nullable=False)
    sentiment = Column(String(20), nullable=True)
    sentiment_score = Column(Integer, default=0)
    word_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
