"""
backend/app/string_validator.py — Evidence Quote Grounding & Substring Verification
"""
import re
from typing import List, Optional, Tuple

# Import schemas (supports running standalone or as a package)
try:
    from app.schemas import GeminiExtractionResult, VerifiedCondition, VerifiedAnalysisResult
except ImportError:
    from schemas import GeminiExtractionResult, VerifiedCondition, VerifiedAnalysisResult


def verify_single_quote(
    quote: str, raw_note: str
) -> Tuple[bool, Optional[int], Optional[int], Optional[str]]:
    """
    Validates whether an evidence quote exists in the source note narrative.
    Returns: (is_verified, start_idx, end_idx, verification_issue)
    """
    if not quote or not quote.strip():
        return False, None, None, "Evidence quote is empty or missing."

    clean_quote = quote.strip()

    # Pass 1: Exact verbatim substring match
    start = raw_note.find(clean_quote)
    if start != -1:
        return True, start, start + len(clean_quote), None

    # Pass 2: Case-insensitive match (recovers casing changes)
    lower_raw = raw_note.lower()
    lower_quote = clean_quote.lower()
    start = lower_raw.find(lower_quote)
    if start != -1:
        return True, start, start + len(clean_quote), None

    # Pass 3: Whitespace-normalized match (recovers newlines and extra spaces)
    collapsed_quote = re.sub(r"\s+", " ", clean_quote)
    pattern = re.escape(collapsed_quote).replace(r"\ ", r"\s+")
    match = re.search(pattern, raw_note, flags=re.IGNORECASE)
    if match:
        return True, match.start(), match.end(), None

    # Pass 4: Failed match — Quote modified or paraphrased by model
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
    Enriches all conditions extracted by Gemini with string offsets and verification flags.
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