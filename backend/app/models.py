"""
backend/app/models.py — SQLAlchemy Relational Models
"""
import uuid
from datetime import datetime, date
from sqlalchemy import Column, String, Text, Integer, Date, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database import Base

class ClinicalNote(Base):
    __tablename__ = "clinical_notes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False, index=True)
    patient_pseudonym = Column(String, nullable=False)
    visit_date = Column(Date, nullable=False, default=date.today)
    raw_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    analyses = relationship("AIAnalysis", back_populates="note", cascade="all, delete-orphan")
    reviews = relationship("ReviewedAnalysis", back_populates="note", cascade="all, delete-orphan")


class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    note_id = Column(String, ForeignKey("clinical_notes.id"), nullable=False, index=True)
    version_number = Column(Integer, default=1, nullable=False)
    model_name = Column(String, default="gemini-3.6-flash", nullable=False)
    summary = Column(Text, nullable=False)
    conditions = Column(JSONB, nullable=False)
    documentation_gaps = Column(JSONB, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("ClinicalNote", back_populates="analyses")


class ReviewedAnalysis(Base):
    __tablename__ = "reviewed_analyses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    note_id = Column(String, ForeignKey("clinical_notes.id"), nullable=False, index=True)
    source_ai_analysis_id = Column(String, ForeignKey("ai_analyses.id"), nullable=False)
    summary = Column(Text, nullable=False)
    conditions = Column(JSONB, nullable=False)
    documentation_gaps = Column(JSONB, nullable=False)
    reviewed_by = Column(String, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("ClinicalNote", back_populates="reviews")