"""
backend/app/routes/api.py — Core Note Insight API Router
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ClinicalNote, AIAnalysis, ReviewedAnalysis
from app.gemini import analyze_clinical_note_with_model
from app.string_validator import validate_and_enrich_analysis
from app.auth import get_current_user, CurrentUser
from app.schemas import (
    NoteSubmitRequest,
    AnalysisResponseSchema,
    ReviewSaveRequest,
    HistoryItemSchema,
    AuditCompareSchema
)

router = APIRouter()

# ------------------------------------------------------------------------------
# 1. SUBMIT & ANALYZE NOTE
# ------------------------------------------------------------------------------
@router.post("/notes/submit-and-analyze", response_model=AnalysisResponseSchema)
def submit_and_analyze(
    payload: NoteSubmitRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user)
):
    # 1. Save source clinical note narrative to Neon
    new_note = ClinicalNote(
        user_id=current_user.uid,
        patient_pseudonym=payload.patient_pseudonym,
        visit_date=payload.visit_date,
        raw_text=payload.raw_text
    )
    db.add(new_note)
    db.flush()  # Generates new_note.id

    # 2. Extract with Gemini & enrich with string_validator
    raw_ai, used_model = analyze_clinical_note_with_model(payload.raw_text)
    enriched = validate_and_enrich_analysis(raw_ai, payload.raw_text)

    # 3. Handle versioning for duplicate/consistency runs on same note
    existing_runs = db.query(AIAnalysis).filter(AIAnalysis.note_id == new_note.id).count()
    version = existing_runs + 1

    # 4. Save Immutable AI Analysis Draft
    conditions_json = [c.model_dump() for c in enriched.conditions]
    ai_record = AIAnalysis(
        note_id=new_note.id,
        version_number=version,
        model_name=used_model,
        summary=enriched.summary,
        conditions=conditions_json,
        documentation_gaps=enriched.documentation_gaps
    )
    db.add(ai_record)
    db.commit()
    db.refresh(ai_record)

    return AnalysisResponseSchema(
        note_id=new_note.id,
        ai_analysis_id=ai_record.id,
        version_number=ai_record.version_number,
        patient_pseudonym=new_note.patient_pseudonym,
        visit_date=str(new_note.visit_date),
        raw_text=new_note.raw_text,
        summary=ai_record.summary,
        conditions=enriched.conditions,
        documentation_gaps=ai_record.documentation_gaps
    )

# ------------------------------------------------------------------------------
# 2. SAVE HUMAN REVIEW (Doctor Corrections)
# ------------------------------------------------------------------------------
@router.post("/reviews/save")
def save_review(
    payload: ReviewSaveRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user)
):
    note = db.query(ClinicalNote).filter(
        ClinicalNote.id == payload.note_id,
        ClinicalNote.user_id == current_user.uid
    ).first()

    if not note:
        raise HTTPException(status_code=404, detail="Clinical note not found or unauthorized")

    existing_review = db.query(ReviewedAnalysis).filter(
        ReviewedAnalysis.note_id == payload.note_id
    ).first()

    if existing_review:
        existing_review.summary = payload.summary
        existing_review.conditions = payload.conditions
        existing_review.documentation_gaps = payload.documentation_gaps
        existing_review.source_ai_analysis_id = payload.source_ai_analysis_id
        existing_review.reviewed_by = current_user.email
    else:
        new_review = ReviewedAnalysis(
            note_id=payload.note_id,
            source_ai_analysis_id=payload.source_ai_analysis_id,
            summary=payload.summary,
            conditions=payload.conditions,
            documentation_gaps=payload.documentation_gaps,
            reviewed_by=current_user.email
        )
        db.add(new_review)

    db.commit()
    return {"status": "success", "message": "Clinician review saved successfully."}

# ------------------------------------------------------------------------------
# 3. GET HISTORY (Newest First)
# ------------------------------------------------------------------------------
@router.get("/notes/history", response_model=List[HistoryItemSchema])
def get_notes_history(
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user)
):
    notes = db.query(ClinicalNote).filter(
        ClinicalNote.user_id == current_user.uid
    ).order_by(ClinicalNote.created_at.desc()).all()

    history = []
    for note in notes:
        review = db.query(ReviewedAnalysis).filter(ReviewedAnalysis.note_id == note.id).first()
        latest_ai = db.query(AIAnalysis).filter(AIAnalysis.note_id == note.id).order_by(AIAnalysis.version_number.desc()).first()

        cond_count = len(review.conditions) if review else (len(latest_ai.conditions) if latest_ai else 0)
        review_status = "reviewed" if review else "pending"

        history.append(
            HistoryItemSchema(
                note_id=note.id,
                patient_pseudonym=note.patient_pseudonym,
                visit_date=str(note.visit_date),
                created_at=note.created_at.strftime("%Y-%m-%d %H:%M"),
                condition_count=cond_count,
                review_status=review_status
            )
        )
    return history

# ------------------------------------------------------------------------------
# 4. AUDIT DIFF (Side-by-Side: AI Output vs Doctor Edits)
# ------------------------------------------------------------------------------
@router.get("/notes/{note_id}/audit", response_model=AuditCompareSchema)
def get_note_audit(
    note_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user)
):
    note = db.query(ClinicalNote).filter(
        ClinicalNote.id == note_id,
        ClinicalNote.user_id == current_user.uid
    ).first()

    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    latest_ai = db.query(AIAnalysis).filter(
        AIAnalysis.note_id == note.id
    ).order_by(AIAnalysis.version_number.desc()).first()

    review = db.query(ReviewedAnalysis).filter(
        ReviewedAnalysis.note_id == note.id
    ).first()

    return AuditCompareSchema(
        note_id=note.id,
        patient_pseudonym=note.patient_pseudonym,
        visit_date=str(note.visit_date),
        raw_text=note.raw_text,
        ai_analysis={
            "summary": latest_ai.summary if latest_ai else "",
            "conditions": latest_ai.conditions if latest_ai else [],
            "documentation_gaps": latest_ai.documentation_gaps if latest_ai else [],
            "version_number": latest_ai.version_number if latest_ai else 1,
            "created_at": str(latest_ai.created_at) if latest_ai else ""
        },
        reviewed_analysis={
            "summary": review.summary,
            "conditions": review.conditions,
            "documentation_gaps": review.documentation_gaps,
            "reviewed_by": review.reviewed_by,
            "updated_at": str(review.updated_at)
        } if review else None
    )