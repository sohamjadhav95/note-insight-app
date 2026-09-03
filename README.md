# Note Insight 🩺

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-8E75B2?style=for-the-badge&logo=googlebard&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

Note Insight is an AI-powered Clinical Documentation Improvement (CDI) and medical coding assistant. It automatically ingests free-text clinical SOAP notes, extracts standardized diagnoses, maps them to ICD-10 codes, and verifies evidence directly against the original clinical narrative.

## 🚀 Live Production Environments

- **Live Frontend (Vercel):** [https://note-insight-app.vercel.app](https://note-insight-app.vercel.app)
- **Live Backend API (Render):** [https://note-insight-app.onrender.com](https://note-insight-app.onrender.com)
- **Interactive Swagger Docs:** [https://note-insight-app.onrender.com/docs](https://note-insight-app.onrender.com/docs)
- **Health Check Endpoint:** [https://note-insight-app.onrender.com/api/health](https://note-insight-app.onrender.com/api/health)

---

## 🏗️ System Architecture

```mermaid
graph TD
    UI[React / Vite Frontend]
    Auth[Firebase Auth]
    API[FastAPI Backend]
    DB[(Neon Serverless Postgres)]
    LLM[Google Gemini APIs]

    UI <--> |JWT Token| Auth
    UI --> |REST API| API
    API --> |Verify JWT| Auth
    API <--> |SQLAlchemy| DB
    API <--> |google-genai SDK| LLM
```

## 💾 Three-Tier Relational Data Model

The persistence layer uses a strict three-tier architecture in Neon Serverless PostgreSQL to ensure immutable AI history alongside legally compliant clinician sign-offs.

1. `clinical_notes`: Ingests the original, unedited raw SOAP narrative along with `patient_pseudonym`, `visit_date`, and the tenant's cryptographically verified Firebase `user_id`.
2. `ai_analyses`: Stores immutable, versioned machine extractions (`version_number` increments on re-runs: v1, v2...). This allows clinicians and evaluators to test model consistency across runs without destroying historical baseline records.
3. `reviewed_analyses`: Stores human-in-the-loop edits, sign-offs, condition rejections/additions, modified ICD-10 codes, and auditor metadata (`reviewed_by`, timestamp). This guarantees that machine predictions are kept entirely separate from legally binding clinician sign-offs.

## 🔍 Deterministic Evidence Grounding Engine

The backend incorporates a highly robust, deterministic grounding validation engine (`backend/app/string_validator.py`) to prevent LLM hallucinations. It explicitly **does not rely on LLM token indices** which frequently drift or hallucinate.

Gemini outputs verbatim `evidence_quote` strings, and the Python validator executes a 3-pass substring match on the original raw note:
* **Pass 1:** Exact verbatim substring match.
* **Pass 2:** Case-insensitive fallback match.
* **Pass 3:** Whitespace and newline drift normalization via regex pattern mapping.

The engine computes exact zero-based character offsets (`quote_start_idx`, `quote_end_idx`) used by React to accurately render `<mark>` highlight tags. If an evidence quote was hallucinated or modified by the model, the engine sets `is_verified: False` and populates `verification_issue`.

## 🤖 Inference Resilience & 503 Spike Handling

The inference engine (`backend/app/gemini.py`) is designed for high availability and graceful degradation.

- **Priority Model Cascade:** `gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-3.5-flash`
- **Spike Handling:** Features automatic retry handling with exponential backoff for `503 Service Unavailable` or capacity spikes.
- **Structured Contracts:** Enforces strict structured JSON output directly into Pydantic validation schemas (`GeminiExtractionResult`).
- **Prompt Asset:** The central prompt behavior is governed by `backend/prompts/clinical_extraction.txt`.

## 🛡️ Multi-Tenant Authentication

The platform guarantees total multi-tenant data isolation:
- **UI Client:** Firebase Client SDK manages sessions.
- **Transport:** Axios interceptor attaches the short-lived Firebase `idToken` to every outgoing API request.
- **Backend API:** FastAPI intercepts the Bearer token and performs cryptographic signature verification using the Firebase Admin SDK (`backend/app/auth.py`), extracting the trusted `uid` for Neon Postgres query scoping.

## 🧪 Automated Testing Suite

The backend contains a dedicated `pytest` suite ensuring contract integrity and grounding accuracy.

To run the tests locally:
```bash
cd backend
python -m pytest -v
```

**Test Coverage:**
- `test_validator.py`: Substring indexing, whitespace drift normalization, case recovery, and hallucination rejection.
- `test_schemas.py`: Pydantic payload constraints and disallowed status literals.
- `test_api_security.py`: HTTP `401 Unauthorized` block verification for missing or malformed tokens.

---

## 🛠️ Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/sohamjadhav95/note-insight-app.git
cd note-insight-app
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` with your secrets:
```env
DATABASE_URL=postgresql://user:pass@ep-rest-of-url.us-east-2.aws.neon.tech/neondb?sslmode=require
GEMINI_API_KEY=your_gemini_key
```

Make sure your Firebase Service Account JSON is stored securely (e.g. at `backend/firebase-service-account.json`).

Start the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup (React/Vite)
Open a new terminal window:
```bash
cd frontend
npm install
```

Create `frontend/.env` with your Firebase Web configuration:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:8000/api
```

Start the frontend development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`.