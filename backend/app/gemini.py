"""
backend/app/gemini.py — Resilient Inference Engine with Fallback
"""
import os
import time
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors

try:
    from app.schemas import GeminiExtractionResult
except ImportError:
    from schemas import GeminiExtractionResult

load_dotenv()


def load_prompt_template() -> str:
    current_dir = Path(__file__).resolve().parent
    candidate_paths = [
        current_dir.parent / "prompts" / "clinical_extraction.txt",
        current_dir / "prompts" / "clinical_extraction.txt",
    ]
    for path in candidate_paths:
        if path.exists():
            with open(path, "r", encoding="utf-8") as f:
                return f.read()

    raise FileNotFoundError("Prompt file not found in candidate paths.")


# Resilient multi-tier model priority cascade (all Flash-class models, available on the Gemini API free tier).
# Order prioritizes highest clinical extraction precision first, backed by ultra-low-latency Flash-Lite
# models and multi-generation fallbacks. Any model is skipped automatically on retirement (404),
# timeouts (504), or repeated demand spikes (503).
CANDIDATE_MODELS = [
    "gemini-3.6-flash",          # Tier 1: Primary high-fidelity clinical extraction
    "gemini-3.5-flash-lite",     # Tier 2: Ultra-fast (~2s), highly available
    "gemini-flash-lite-latest",  # Tier 3: Production alias for latest Flash-Lite release
    "gemini-3.5-flash",          # Tier 4: Stable, high capacity
    "gemini-3-flash-preview",    # Tier 5: Reliable preview endpoint
    "gemini-3.1-flash-lite",     # Tier 6: Additional lightweight fallback
    "gemini-3.7-flash",          # Tier 7: Advanced fallback
    "gemini-3.8-flash",          # Tier 8: Next-generation fallback
    "gemini-flash-latest",       # Tier 9: Canonical production Flash alias
]


def analyze_clinical_note_with_model(note_text: str) -> tuple[GeminiExtractionResult, str]:
    """
    Calls Gemini with structured schema output.
    Automatically retries and falls back across models if Google returns a 503 capacity spike.
    Returns (result, model_name) so the model that actually answered can be stored in the audit trail.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set.")

    template = load_prompt_template()
    prompt = template.format(note_text=note_text)

    # Set 30s per-request timeout so slow/hanging models fail fast over to the next candidate
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=30000)
    )
    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=GeminiExtractionResult,
        temperature=0.1,
    )

    last_err = None

    for model_name in CANDIDATE_MODELS:
        for attempt in range(2):  # Try each model up to twice
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                return GeminiExtractionResult.model_validate_json(response.text), model_name
            except errors.ServerError as e:
                # 503 high-demand spike from Google servers
                print(f"[AI RETRY] Model {model_name} returned 503. Retrying (attempt {attempt + 1})...")
                last_err = e
                time.sleep(1.5)
            except Exception as e:
                print(f"[AI ERROR] Model {model_name} failed: {e}")
                last_err = e
                break  # Move directly to the fallback model

    # If all models fail, raise the recorded error
    raise last_err


def analyze_clinical_note(note_text: str) -> GeminiExtractionResult:
    """
    Calls Gemini with structured schema output.
    Automatically retries and falls back across models if Google returns a 503 capacity spike.
    """
    result, _model_name = analyze_clinical_note_with_model(note_text)
    return result
