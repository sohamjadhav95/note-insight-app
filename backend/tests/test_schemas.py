"""
backend/tests/test_schemas.py — Pydantic Schema Validation Tests
"""
import pytest
from pydantic import ValidationError
from app.schemas import NoteSubmitRequest, RawExtractedCondition

def test_note_submit_request_valid():
    req = NoteSubmitRequest(
        patient_pseudonym="PT-100",
        raw_text="Valid narrative text that meets the minimum length requirement.",
        visit_date="2026-09-03"
    )
    assert req.patient_pseudonym == "PT-100"
    assert len(req.raw_text) >= 10

def test_note_submit_request_rejects_empty():
    with pytest.raises(ValidationError):
        NoteSubmitRequest(patient_pseudonym="PT-100", raw_text="too short", visit_date="2026-09-03")

def test_condition_status_literal_enforcement():
    # Valid status
    cond = RawExtractedCondition(
        condition_name="Hypertension",
        evidence_quote="BP 140/90",
        documentation_status="ambiguous",
        icd10_code="I10",
        confidence=0.9
    )
    assert cond.documentation_status == "ambiguous"

    # Invalid status should throw ValidationError
    with pytest.raises(ValidationError):
        RawExtractedCondition(
            condition_name="Hypertension",
            evidence_quote="BP 140/90",
            documentation_status="unknown_status_tag",  # Disallowed literal
            icd10_code="I10",
            confidence=0.9
        )
