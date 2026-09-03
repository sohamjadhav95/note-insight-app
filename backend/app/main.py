"""
backend/app/main.py — FastAPI App Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes.api import router as api_router

# Auto-create tables in Neon Postgres
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Note Insight API", version="1.0.0")

# Explicit origins for Vercel production, preview deployments, and local dev
origins = [
    "https://note-insight-app.vercel.app",
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",  # Matches preview branch URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount endpoints
app.include_router(api_router, prefix="/api")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Note Insight"}