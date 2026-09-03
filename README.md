# 🩺 Note Insight — AI-Powered Clinical Documentation & Audit Workspace

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Neon](https://img.shields.io/badge/Database-Neon%20Postgres-00E599?style=flat&logo=postgresql&logoColor=white)](https://neon.tech)
[![Gemini](https://img.shields.io/badge/AI-Google%20Gemini%202.5-4285F4?style=flat&logo=google&logoColor=white)](https://ai.google.dev)
[![Render](https://img.shields.io/badge/Backend-Render.com-46E3B7?style=flat&logo=render&logoColor=white)](https://render.com)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com)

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
- Priority model cascade: `gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-3.5-flash`.
- Automatic retry logic with exponential backoff on `503 Service Unavailable`.
- Decoupled prompt engineering stored in `backend/prompts/clinical_extraction.txt`.

### 4. Interactive Clinician Workspace & Audit Diff
- **Highlight Viewer:** Uses character offsets to wrap grounded quotes in `<mark>` tags in the raw narrative.
- **Card-Based Editor:** Clinicians can edit condition names, correct ICD-10 suggestions, update documentation status, or reject false positives with one click.
- **Side-by-Side Audit Modal:** Compares the original machine-generated draft (v1) against final human sign-offs to evaluate AI extraction performance.

---

## 🧪 Automated Testing

The backend includes a comprehensive `pytest` suite testing string math, validation boundaries, schema constraints, and API security:

```bash
cd backend
pytest -v
```

**Test Coverage Highlights:**
- `test_validator.py`: Substring indexing, case-folding recovery, whitespace normalization, and hallucination rejection.
- `test_schemas.py`: Pydantic v2 type coercion, condition documentation status literal enforcement.
- `test_api_security.py`: Token validation guards, rejection of unauthenticated requests (401 Unauthorized), and malformed payload handling (422 Unprocessable Entity).

---

## 💻 Local Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- Neon PostgreSQL database instance
- Google Gemini API key
- Firebase project with Authentication enabled

### 1. Backend Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env`:
```ini
DATABASE_URL=postgresql://<user>:<password>@<neon-host>/<dbname>?sslmode=require
GEMINI_API_KEY=your_gemini_api_key
FIREBASE_CREDENTIALS_PATH=firebase-service-account.json
```

Start the development server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```ini
VITE_API_BASE_URL=http://localhost:8000/api
VITE_FIREBASE_API_KEY=your_firebase_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Start the Vite development server:
```bash
npm run dev
```

---

## 📂 Repository Structure

```text
note-insight-app/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── api.py              # API endpoints (/notes, /reviews, /history, /audit)
│   │   ├── auth.py                 # Firebase Admin token verification dependency
│   │   ├── database.py             # SQLAlchemy engine & Neon session manager
│   │   ├── gemini.py               # Gemini SDK inference with fallback cascade
│   │   ├── main.py                 # FastAPI application & CORS configuration
│   │   ├── models.py               # 3-Tier relational ORM models
│   │   ├── schemas.py              # Single source of truth Pydantic schemas
│   │   └── string_validator.py     # Substring offset math & hallucination guard
│   ├── prompts/
│   │   └── clinical_extraction.txt # Structured extraction prompt template
│   ├── tests/                      # Automated test suite
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/                    # Axios client & Firebase configuration
│   │   ├── components/             # HighlightedViewer, ConditionCard, ReviewWorkspace, etc.
│   │   ├── contexts/               # Firebase AuthContext provider
│   │   ├── pages/                  # LoginPage & navigation views
│   │   ├── types/                  # Strict TypeScript mirror of backend schemas
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── .env
├── sample_notes.json               # Standardized SOAP note evaluation dataset
└── README.md
```