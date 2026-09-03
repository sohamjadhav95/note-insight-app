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