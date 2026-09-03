"""
backend/app/gemini.py — Gemini Inference Engine
"""
import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Import schemas (supports running standalone or as a package)
try:
    from app.schemas import GeminiExtractionResult
except ImportError:
    from schemas import GeminiExtractionResult

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


def load_prompt_template() -> str:
    """Locates and reads backend/prompts/clinical_extraction.txt dynamically."""
    current_dir = Path(__file__).resolve().parent
    # Check both backend/prompts and backend/app/prompts
    candidate_paths = [
        current_dir.parent / "prompts" / "clinical_extraction.txt",
        current_dir / "prompts" / "clinical_extraction.txt",
    ]

    for path in candidate_paths:
        if path.exists():
            with open(path, "r", encoding="utf-8") as f:
                return f.read()

    raise FileNotFoundError(
        f"Prompt file not found. Checked:\n - {candidate_paths[0]}\n - {candidate_paths[1]}"
    )


def analyze_clinical_note(note_text: str) -> GeminiExtractionResult:
    """
    Calls Gemini 3.6 Flash with structured JSON output enforced by GeminiExtractionResult.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment or .env file.")

    template = load_prompt_template()
    prompt = template.format(note_text=note_text)

    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GeminiExtractionResult,
            temperature=0.1,
        ),
    )

    return GeminiExtractionResult.model_validate_json(response.text)


# Quick terminal test
if __name__ == "__main__":
    sample = (
        "62yo M with hx of type 2 diabetes mellitus and chronic kidney disease stage 3. "
        "A1c today is 8.6%. Switched from metformin to Januvia 100mg daily. BP 152/94 mmHg."
    )
    print("Testing gemini.py extraction...")
    res = analyze_clinical_note(sample)
    print(f"Summary: {res.summary}")
    print(f"Found {len(res.conditions)} conditions.")