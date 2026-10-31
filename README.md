# 🩺 Note Insight: AI-Powered Clinical Documentation & Audit Workspace

**Note Insight** is an enterprise-grade clinical documentation improvement (CDI) workspace designed to extract structured clinical conditions, ICD-10 diagnostic codes, and documentation queries from complex, unstructured SOAP narratives.

The platform enforces cryptographic multi-tenant isolation, exact substring evidence grounding with character offsets, immutable versioned model persistence, and side-by-side human audit tracking.

---

## 🌐 Live Deployments

- **Clinical Workspace Web Application:** [https://note-insight-app.vercel.app](https://note-insight-app.vercel.app)
- **Backend API & Swagger Docs:** [https://note-insight-app.onrender.com/docs](https://note-insight-app.onrender.com/docs)
- **Health Check Endpoint:** [https://note-insight-app.onrender.com/api/health](https://note-insight-app.onrender.com/api/health)

---

## 🏗️ System Architecture

```text
                              [ React 18 + TypeScript (Vite) ]
                                  (Hosted on Vercel Edge)
                                             │
                                             │ HTTPS + Bearer JWT
                                             ▼
                                 [ FastAPI REST Backend ]
                                 (Hosted on Render Cloud)
                                             │
        ┌────────────────────────────────────┼────────────────────────────────────┐
        ▼                                    ▼                                    ▼
[ Google Gemini 2.5 ]             [ String Grounding Engine ]            [ Neon PostgreSQL DB ]

Fallback Cascade                - Exact character offsets              - clinical_notes

Structured JSON schema          - Whitespace/case normalization        - ai_analyses (Immutable)

Prompt: clinical_extraction.txt - Hallucination detection              - reviewed_analyses (Human)
```

---

## 🔬 Core Engineering & Clinical Design

### 1. Three-Tier Relational Persistence
To prevent LLM hallucination contamination and maintain medical audit standards, the Neon database isolates state into three distinct tiers:
- **`clinical_notes` (Source of Truth):** Stores raw clinical narratives, patient pseudonyms, visit dates, and the tenant’s cryptographically validated `user_id`.
- **`ai_analyses` (Immutable Model Drafts):** Stores raw machine extractions. Re-running analysis on an existing note increments the `version_number` (v1, v2, ...), allowing clinical evaluators to assess model consistency over time without overwriting prior outputs.
- **`reviewed_analyses` (Human Sign-Offs):** Captures clinician corrections, code reassignments, entity rejections, and reviewer signatures (`reviewed_by`, timestamp).

### 2. Deterministic Substring Grounding (`string_validator.py`)
LLMs often hallucinate start and end character positions across token boundaries. Note Insight solves this by enforcing a two-stage extraction process:
1. Gemini extracts the verbatim evidence phrase (`evidence_quote`).
2. A deterministic string verification engine searches the source narrative using a 3-pass fallback algorithm:
   * **Pass 1:** Exact verbatim character match.
   * **Pass 2:** Case-insensitive match (recovers casing changes made by LLMs).
   * **Pass 3:** Whitespace and newline normalization via regular expressions.
3. Calculates exact `quote_start_idx` and `quote_end_idx`. If a quote was altered or invented by the model, it is flagged as `is_verified: False` with an explicit diagnostic issue.

### 3. Inference Resilience & High-Demand 503 Handling (`gemini.py`)
To prevent Google Cloud cluster demand spikes from surfacing as application errors, the inference layer incorporates:
- Priority model cascade: `gemini-3.6-flash` -> `gemini-3.5-flash-lite` -> `gemini-flash-lite-latest` -> `gemini-3.5-flash` -> `gemini-3-flash-preview` -> `gemini-3.1-flash-lite` -> `gemini-3.7-flash` -> `gemini-3.8-flash` -> `gemini-flash-latest` (9 free-tier Flash-class models with fail-fast cascade).
- Automatic retry logic with exponential backoff on `503 Service Unavailable`.
- Decoupled prompt engineering stored in `backend/prompts/clinical_extraction.txt`.

### 4. Interactive Clinician Workspace & Audit Diff
- **Highlight Viewer:** Uses character offsets to wrap grounded quotes in `<mark>` tags in the raw narrative.
- **Card-Based Editor:** Clinicians can edit condition names, correct ICD-10 suggestions, update documentation status, or reject false positives with one click.
- **Side-by-Side Audit Modal:** Compares the original machine-generated draft (v1) against final human sign-offs to evaluate AI extraction performance.

---

> **Looking for installation instructions or how to run the app locally?**
> 👉 Check out the [Developer & Installation Guide (GUIDE.md)](./GUIDE.md)