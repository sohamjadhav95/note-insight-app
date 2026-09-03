"""
backend/app/main.py — FastAPI App Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes.api import router as api_router

# Create database tables automatically on Neon Postgres
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Note Insight API", version="1.0.0")

# Permissive CORS so you can connect your frontend from any local port or file
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all endpoints under /api
app.include_router(api_router, prefix="/api")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Note Insight"}