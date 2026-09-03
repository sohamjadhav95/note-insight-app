"""
backend/app/auth.py — Firebase Authentication & Token Dependency
"""
import os
from pathlib import Path
from pydantic import BaseModel
from fastapi import Header, HTTPException, status
import firebase_admin
from firebase_admin import credentials, auth

class CurrentUser(BaseModel):
    uid: str
    email: str

def init_firebase():
    if not firebase_admin._apps:
        base_dir = Path(__file__).resolve().parent.parent

        # 1. Check env variable if provided
        env_path = os.getenv("FIREBASE_CREDENTIALS_PATH")
        
        # Candidate paths to search
        candidate_paths = [
            Path(env_path) if env_path else None,
            Path("/etc/secrets/firebase-service-account.json"),          # Render default
            base_dir / "firebase-service-account.json",                   # Local backend root
            base_dir.parent / "firebase-service-account.json",            # Repo root
        ]

        cred_file = None
        for p in candidate_paths:
            if p and p.exists():
                cred_file = str(p)
                break

        if not cred_file:
            raise FileNotFoundError("CRITICAL: Firebase service account JSON not found in local or Render paths.")

        cred = credentials.Certificate(cred_file)
        firebase_admin.initialize_app(cred)

init_firebase()

async def get_current_user(authorization: str = Header(default=None)) -> CurrentUser:
    """
    Validates Firebase Bearer JWT token directly against Firebase Admin SDK.
    Extracts the cryptographically verified uid and email.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or malformed Authorization header. Expected 'Bearer <token>'"
        )

    token = authorization.split("Bearer ")[1].strip()

    try:
        decoded_token = auth.verify_id_token(token)
        return CurrentUser(
            uid=decoded_token["uid"],
            email=decoded_token.get("email", "unknown@clinic.org")
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid or expired authentication token: {str(e)}"
        )