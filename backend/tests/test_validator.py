"""
backend/tests/test_validator.py — Quote Grounding & Substring Verification Tests
"""
import pytest
from app.string_validator import verify_single_quote, validate_and_enrich_analysis
from app.schemas import GeminiExtractionResult, RawExtractedCondition

SAMPLE_NOTE = (
    "Patient is a 62-year-old male with poorly controlled type 2 diabetes mellitus "
    "and stage 3 chronic kidney disease. A1c recorded today is 8.6%.\n"
    "Discontinuing metformin due to GI distress; initiating Januvia 100mg daily."
)

def test_exact_substring_match():
    quote = "poorly controlled type 2 diabetes mellitus"
    is_valid, start, end, issue = verify_single_quote(quote, SAMPLE_NOTE)

    assert is_valid is True
    assert issue is None
    assert start is not None and end is not None
    assert SAMPLE_NOTE[start:end] == quote

def test_case_insensitive_recovery():
    # LLM changed casing of "stage 3 chronic kidney disease"
    quote = "STAGE 3 CHRONIC KIDNEY DISEASE"
    is_valid, start, end, issue = verify_single_quote(quote, SAMPLE_NOTE)

    assert is_valid is True
    assert issue is None
    assert SAMPLE_NOTE[start:end].lower() == quote.lower()

def test_whitespace_and_newline_normalization():
    # Quote spans across newline with irregular spaces
    quote = "8.6%.  Discontinuing metformin"
    is_valid, start, end, issue = verify_single_quote(quote, SAMPLE_NOTE)

    assert is_valid is True
    assert issue is None

def test_hallucinated_quote_flagged():
    # Model hallucinated text not present in the note
    quote = "Patient exhibits severe peripheral neuropathy in bilateral feet"
    is_valid, start, end, issue = verify_single_quote(quote, SAMPLE_NOTE)

    assert is_valid is False
    assert start is None
    assert end is None
    assert "Quote unverified" in issue

def test_empty_quote_handling():
    is_valid, start, end, issue = verify_single_quote("", SAMPLE_NOTE)
    assert is_valid is False
    assert "empty" in issue.lower()

def test_validate_and_enrich_analysis_pipeline():
    mock_extraction = GeminiExtractionResult(
        summary="Test encounter summary.",
        conditions=[
            RawExtractedCondition(
                condition_name="Type 2 Diabetes",
                evidence_quote="poorly controlled type 2 diabetes mellitus",
                documentation_status="well_documented",
                icd10_code="E11.65",
                confidence=0.95
            ),
            RawExtractedCondition(
                condition_name="Peripheral Neuropathy",
                evidence_quote="severe peripheral neuropathy in bilateral feet",
                documentation_status="ambiguous",
                icd10_code="E11.40",
                confidence=0.70
            )
        ],
        documentation_gaps=["Check urine microalbumin."]
    )

    enriched = validate_and_enrich_analysis(mock_extraction, SAMPLE_NOTE)

    assert len(enriched.conditions) == 2
    # Condition 1 is verified
    assert enriched.conditions[0].is_verified is True
    assert enriched.conditions[0].quote_start_idx is not None

    # Condition 2 is flagged as unverified
    assert enriched.conditions[1].is_verified is False
    assert enriched.conditions[1].quote_start_idx is None
    assert enriched.conditions[1].verification_issue is not None
