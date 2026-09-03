"""
gemini.py — Raw Structured Extraction via Gemini 2.5 Flash
Run directly: python gemini.py
"""

import os
import json
from typing import List, Literal
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

load_dotenv()


# ------------------------------------------------------------------------------
# 1. PYDANTIC SCHEMAS ENFORCED ON GEMINI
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
        description="Approximate standard ICD-10 diagnosis code (e.g., 'E11.9', 'I10', 'N18.30')"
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
        description="All clinical conditions identified in the note narrative"
    )
    documentation_gaps: List[str] = Field(
        description="Actionable queries or missing specifics (e.g., unstated control status, unlinked meds)"
    )


# ------------------------------------------------------------------------------
# 2. EXTRACTION FUNCTION
# ------------------------------------------------------------------------------
def analyze_clinical_note(note_text: str) -> GeminiExtractionResult:
    """
    Sends the clinical note narrative to Gemini with structured JSON output enforcement.
    Returns parsed GeminiExtractionResult instance.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment or .env file.")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    You are an expert clinical documentation improvement (CDI) specialist and medical coding auditor.
    Analyze the following clinical SOAP note narrative.

    REQUIREMENTS:
    1. Extract all active, suspected, or addressed clinical conditions.
    2. For each condition, extract a VERBATIM evidence quote directly from the note text.
       DO NOT paraphrase, edit, or invent quotes. The quote must exist as an exact substring.
    3. Determine the documentation quality:
       - 'well_documented': Condition has specific type/stage and clear management or diagnostic plan.
       - 'ambiguous': Mentioned without full specificity, severity, or control status.
       - 'mentioned_without_assessment': Listed in history or meds without an active assessment or plan.
    4. Suggest an approximate standard ICD-10 diagnosis code (e.g., E11.9, I10, N18.30).
    5. Assign a confidence score between 0.0 and 1.0.
    6. Identify specific, actionable documentation gaps (e.g., missing lab target, unlinked medication).
    7. Provide a concise 1-3 sentence clinical encounter summary.

    CLINICAL NOTE:
    {note_text}
    """

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GeminiExtractionResult,
            temperature=0.1,
        ),
    )

    return GeminiExtractionResult.model_validate_json(response.text)


# ------------------------------------------------------------------------------
# 3. DIRECT EXECUTION TEST
# ------------------------------------------------------------------------------
if __name__ == "__main__":
    sample_note = (
        "62yo M with hx of type 2 diabetes mellitus and chronic kidney disease stage 3 presents "
        "for routine 3-month follow-up. A1c today is 8.6%, elevated from 7.9% last visit. Patient "
        "admits to frequently skipping metformin due to GI upset and diarrhea; after counseling, "
        "we will transition him to Januvia 100mg daily and discontinue metformin. Renal panel shows "
        "eGFR stable at 48 mL/min, serum creatinine 1.5. Microalbuminuria pending. BP in triage was "
        "152/94 mmHg. Patient is currently on Lisinopril 20mg daily but admits he ran out of "
        "medication two weeks ago and has not checked his blood pressures at home."
    )

    print("\n" + "=" * 60)
    print("RUNNING GEMINI STRUCTURED EXTRACTION TEST")
    print("=" * 60)
    print(f"Input Note Length: {len(sample_note)} characters\n")

    result = analyze_clinical_note(sample_note)

    print("Summary:\n", result.summary)
    print(f"\nConditions Found ({len(result.conditions)}):")
    for idx, c in enumerate(result.conditions, 1):
        print(f"  {idx}. {c.condition_name} [{c.icd10_code}] | Status: {c.documentation_status}")
        print(f"     Evidence Quote: \"{c.evidence_quote}\"")
        print(f"     Confidence: {round(c.confidence * 100)}%")

    print(f"\nDocumentation Gaps ({len(result.documentation_gaps)}):")
    for idx, gap in enumerate(result.documentation_gaps, 1):
        print(f"  {idx}. {gap}")

    print("\n" + "=" * 60)
    print("RAW JSON PAYLOAD:")
    print(json.dumps(result.model_dump(), indent=2))