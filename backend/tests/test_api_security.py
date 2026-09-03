"""
backend/tests/test_api_security.py — API Boundary & Auth Tests
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_submit_without_auth_fails():
    payload = {
        "patient_pseudonym": "PT-9999",
        "raw_text": "Patient has uncontrolled hypertension and needs medication adjustment.",
        "visit_date": "2026-09-03"
    }
    # No Authorization header supplied
    response = client.post("/api/notes/submit-and-analyze", json=payload)
    assert response.status_code == 401

def test_submit_with_invalid_token_format_fails():
    payload = {
        "patient_pseudonym": "PT-9999",
        "raw_text": "Patient has uncontrolled hypertension and needs medication adjustment.",
        "visit_date": "2026-09-03"
    }
    # Malformed Authorization header
    response = client.post(
        "/api/notes/submit-and-analyze",
        json=payload,
        headers={"Authorization": "Basic invalid-token"}
    )
    assert response.status_code == 401
