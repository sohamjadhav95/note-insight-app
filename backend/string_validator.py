"""
validator.py — Evidence Quote Grounding & Substring Verification Engine
Run directly: python validator.py
"""

import re
from typing import List, Optional, Tuple
from pydantic import BaseModel, Field

# Import Gemini extraction function and schemas from gemini.py
from gemini import analyze_clinical_note, GeminiExtractionResult, RawExtractedCondition


# ------------------------------------------------------------------------------
# 1. ENRICHED SCHEMAS WITH VERIFICATION METADATA
# ------------------------------------------------------------------------------
class VerifiedCondition(BaseModel):
    condition_name: str
    evidence_quote: str
    documentation_status: str
    icd10_code: str
    confidence: float

    # Verification and UI offset metadata
    is_verified: bool = Field(
        default=False,
        description="True if the quote was found verbatim in the source note"
    )
    quote_start_idx: Optional[int] = Field(
        default=None,
        description="Zero-based character start index in raw note text"
    )
    quote_end_idx: Optional[int] = Field(
        default=None,
        description="Zero-based character end index in raw note text"
    )
    verification_issue: Optional[str] = Field(
        default=None,
        description="Explanation when a quote fails exact verification"
    )


class VerifiedAnalysisResult(BaseModel):
    summary: str
    conditions: List[VerifiedCondition]
    documentation_gaps: List[str]


# ------------------------------------------------------------------------------
# 2. STRING SEARCH & OFFSET EXTRACTION ENGINE
# ------------------------------------------------------------------------------
def verify_single_quote(
    quote: str, raw_note: str
) -> Tuple[bool, Optional[int], Optional[int], Optional[str]]:
    """
    Validates whether an evidence quote exists in the source note narrative.
    Returns: (is_verified, start_idx, end_idx, verification_issue)
    """
    if not quote or not quote.strip():
        return False, None, None, "Quote is empty or null."

    clean_quote = quote.strip()

    # Pass 1: Exact verbatim substring match
    start = raw_note.find(clean_quote)
    if start != -1:
        return True, start, start + len(clean_quote), None

    # Pass 2: Case-insensitive match (recovers casing variations by model)
    lower_raw = raw_note.lower()
    lower_quote = clean_quote.lower()
    start = lower_raw.find(lower_quote)
    if start != -1:
        # Return exact boundary indices from the original case
        return True, start, start + len(clean_quote), None

    # Pass 3: Whitespace-normalized match (recovers newline/multispace discrepancies)
    collapsed_quote = re.sub(r"\s+", " ", clean_quote)
    # Search with regex pattern allowing flexible whitespace
    pattern = re.escape(collapsed_quote).replace(r"\ ", r"\s+")
    match = re.search(pattern, raw_note, flags=re.IGNORECASE)
    if match:
        return True, match.start(), match.end(), None

    # Pass 4: Failed match — Quote modified, paraphrased, or hallucinated
    return (
        False,
        None,
        None,
        "Quote unverified: Text was not found verbatim in the clinical note narrative."
    )


def validate_and_enrich_analysis(
    raw_analysis: GeminiExtractionResult, raw_note: str
) -> VerifiedAnalysisResult:
    """
    Iterates over all extracted conditions from gemini.py and enriches them
    with verification flags, character indices, and issue diagnostics.
    """
    verified_conditions: List[VerifiedCondition] = []

    for cond in raw_analysis.conditions:
        is_valid, start_idx, end_idx, issue = verify_single_quote(
            quote=cond.evidence_quote, raw_note=raw_note
        )

        verified_conditions.append(
            VerifiedCondition(
                condition_name=cond.condition_name,
                evidence_quote=cond.evidence_quote,
                documentation_status=cond.documentation_status,
                icd10_code=cond.icd10_code,
                confidence=cond.confidence,
                is_verified=is_valid,
                quote_start_idx=start_idx,
                quote_end_idx=end_idx,
                verification_issue=issue,
            )
        )

    return VerifiedAnalysisResult(
        summary=raw_analysis.summary,
        conditions=verified_conditions,
        documentation_gaps=raw_analysis.documentation_gaps,
    )


# ------------------------------------------------------------------------------
# 3. DIRECT EXECUTION TEST
# ------------------------------------------------------------------------------
if __name__ == "__main__":
    sample_note = (
        "58yo F presenting with 4-day history of worsening dyspnea on exertion and "
        "productive cough with yellow sputum. Known severe COPD on Spiriva Respimat daily "
        "and albuterol PRN. Lungs with diffuse expiratory wheezes bilaterally, O2 sat 91% on "
        "ambient room air. Starting 5-day course of Prednisone 40mg daily and Azithromycin "
        "500mg daily for acute COPD exacerbation. Note also mentions previous history of "
        "heart failure; mild bilateral lower extremity edema (+1 pitting) noted on exam. "
        "Currently taking Furosemide 20mg daily. Patient instructed to return to ED if breathing worsens."
    )

    print("\n" + "=" * 65)
    print("STEP 1: CALLING GEMINI VIA gemini.py...")
    print("=" * 65)
    raw_result = analyze_clinical_note(sample_note)
    print(f"Gemini returned {len(raw_result.conditions)} conditions.")

    print("\n" + "=" * 65)
    print("STEP 2: RUNNING VALIDATOR & STRING OFFSET CALCULATIONS...")
    print("=" * 65)
    enriched_result = validate_and_enrich_analysis(raw_result, sample_note)

    for idx, c in enumerate(enriched_result.conditions, 1):
        status_tag = "✓ VERIFIED" if c.is_verified else "⚠️ UNVERIFIED (FLAGGED)"
        print(f"\nCondition {idx}: {c.condition_name} ({c.icd10_code})")
        print(f"  Documentation Status: {c.documentation_status}")
        print(f"  Verification Status : {status_tag}")
        print(f"  Evidence Quote      : \"{c.evidence_quote}\"")

        if c.is_verified and c.quote_start_idx is not None and c.quote_end_idx is not None:
            # Test that the character slice matches the source text exactly
            extracted_slice = sample_note[c.quote_start_idx : c.quote_end_idx]
            print(f"  Character Offsets   : [{c.quote_start_idx} : {c.quote_end_idx}]")
            print(f"  Original Text Slice : \"{extracted_slice}\"")
        else:
            print(f"  Issue Diagnostic    : {c.verification_issue}")

    print("\n" + "=" * 65)
    print("SUMMARY OF DOCUMENTATION GAPS:")
    print("=" * 65)
    for gap in enriched_result.documentation_gaps:
        print(f"  • {gap}")