# 📖 Note Insight — Developer & Installation Guide

This guide covers how to set up the Note Insight workspace locally, run the automated testing suite, and navigate the repository structure.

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

The app will be available at `http://localhost:5173`.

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
├── GUIDE.md                        # Local setup and testing guide
└── README.md                       # Project overview & architecture
```
