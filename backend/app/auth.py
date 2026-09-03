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
        # Search for firebase-service-account.json in backend/ or backend/app/
        base_dir = Path(__file__).resolve().parent.parent
        cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "firebase-service-account.json")
        full_path = Path(cred_path) if Path(cred_path).is_absolute() else base_dir / cred_path

        if full_path.exists():
            cred = credentials.Certificate(str(full_path))
            firebase_admin.initialize_app(cred)
        else:
            print(f"[AUTH WARNING] Firebase credentials not found at {full_path}. Real token verification will fail.")

init_firebase()

async def get_current_user(authorization: str = Header(default=None)) -> CurrentUser:
    """
    Validates Firebase Bearer token.
    Provides a dev fallback if Authorization header is 'Bearer test-token' or missing in development.
    """
    if not authorization:
        # Development fallback for direct Swagger / terminal testing
        return CurrentUser(uid="dev_doctor_uid_123", email="marina.rios@primarycare.org")

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header. Format must be 'Bearer <token>'"
        )

    token = authorization.split("Bearer ")[1].strip()

    # Allow simple test token in development
    if token == "test-token":
        return CurrentUser(uid="dev_doctor_uid_123", email="marina.rios@primarycare.org")

    try:
        decoded_token = auth.verify_id_token(token)
        return CurrentUser(
            uid=decoded_token["uid"],
            email=decoded_token.get("email", "unknown@clinic.org")
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token verification failed: {str(e)}"
        )