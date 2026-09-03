"""
backend/app/schemas.py — Centralized Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import date


# ------------------------------------------------------------------------------
# 1. RAW GEMINI OUTPUT SCHEMAS
# ------------------------------------------------------------------------------
class RawExtractedCondition(BaseModel):
    condition_name: str = Field(
        description="Standard clinical name of the condition (e.g., 'Type 2 Diabetes Mellitus')"
    )
    evidence_quote: str = Field(
        description="Exact verbatim sentence or phrase extracted directly from the note text"
    )
    documentation_status: Literal[
        "well_documented", "ambiguous", "mentioned_without_assessment"
    ] = Field(
        description="Clinical documentation quality assessment"
    )
    icd10_code: str = Field(
        description="Approximate standard ICD-10 diagnosis code (e.g., 'E11.9', 'I10')"
    )
    confidence: float = Field(
        ge=0.0,
        le=1.0,
        description="Confidence score between 0.0 and 1.0"
    )


class GeminiExtractionResult(BaseModel):
    summary: str = Field(
        description="Concise 1-3 sentence clinical encounter summary"
    )
    conditions: List[RawExtractedCondition] = Field(
        description="List of clinical conditions identified in the note"
    )
    documentation_gaps: List[str] = Field(
        description="List of actionable documentation deficiency queries"
    )


# ------------------------------------------------------------------------------
# 2. ENRICHED & VERIFIED SCHEMAS (Post-Validator)
# ------------------------------------------------------------------------------
class VerifiedCondition(RawExtractedCondition):
    is_verified: bool = Field(
        default=False,
        description="True if the quote was found verbatim in the source note"
    )
    quote_start_idx: Optional[int] = Field(
        default=None,
        description="Zero-based character start index in source note"
    )
    quote_end_idx: Optional[int] = Field(
        default=None,
        description="Zero-based character end index in source note"
    )
    verification_issue: Optional[str] = Field(
        default=None,
        description="Reason if the quote failed exact verification"
    )


class VerifiedAnalysisResult(BaseModel):
    summary: str
    conditions: List[VerifiedCondition]
    documentation_gaps: List[str]


# ------------------------------------------------------------------------------
# 3. API REQUEST & RESPONSE CONTRACTS
# ------------------------------------------------------------------------------
class NoteSubmitRequest(BaseModel):
    patient_pseudonym: str = Field(default="PT-UNKNOWN")
    visit_date: date = Field(default_factory=date.today)
    raw_text: str = Field(min_length=10)


class AnalysisResponseSchema(BaseModel):
    note_id: str
    ai_analysis_id: str
    version_number: int
    patient_pseudonym: str
    visit_date: str
    raw_text: str
    summary: str
    conditions: List[VerifiedCondition]
    documentation_gaps: List[str]


class ReviewSaveRequest(BaseModel):
    note_id: str
    source_ai_analysis_id: str
    summary: str
    conditions: List[dict]
    documentation_gaps: List[str]


class HistoryItemSchema(BaseModel):
    note_id: str
    patient_pseudonym: str
    visit_date: str
    created_at: str
    condition_count: int
    review_status: Literal["reviewed", "pending"]


class AuditCompareSchema(BaseModel):
    note_id: str
    patient_pseudonym: str
    visit_date: str
    raw_text: str
    ai_analysis: dict
    reviewed_analysis: Optional[dict] = None