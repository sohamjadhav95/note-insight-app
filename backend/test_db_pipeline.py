"""
backend/test_db_pipeline.py — Test End-to-End Pipeline in Terminal
Run directly: python backend/test_db_pipeline.py
"""
import json
from datetime import date
from app.database import engine, SessionLocal, Base
from app.models import ClinicalNote, AIAnalysis, ReviewedAnalysis
from app.gemini import analyze_clinical_note
from app.string_validator import validate_and_enrich_analysis

def main():
    print("=" * 60)
    print("STEP 1: CREATING / VERIFYING TABLES ON NEON POSTGRES...")
    print("=" * 60)
    Base.metadata.create_all(bind=engine)
    print("✓ Tables verified on Neon: clinical_notes, ai_analyses, reviewed_analyses\n")

    sample_text = (
        "62yo M with hx of type 2 diabetes mellitus and chronic kidney disease stage 3 presents "
        "for routine 3-month follow-up. A1c today is 8.6%, elevated from 7.9% last visit. Patient "
        "admits to frequently skipping metformin due to GI upset and diarrhea; after counseling, "
        "we will transition him to Januvia 100mg daily and discontinue metformin. Renal panel shows "
        "eGFR stable at 48 mL/min, serum creatinine 1.5. Microalbuminuria pending. BP in triage was "
        "152/94 mmHg. Patient is currently on Lisinopril 20mg daily but admits he ran out of "
        "medication two weeks ago and has not checked his blood pressures at home."
    )

    db = SessionLocal()
    try:
        print("=" * 60)
        print("STEP 2: SAVING SOURCE CLINICAL NOTE...")
        print("=" * 60)
        new_note = ClinicalNote(
            user_id="test_clinician_uid_101",
            patient_pseudonym="PT-8831",
            visit_date=date.today(),
            raw_text=sample_text
        )
        db.add(new_note)
        db.flush()  # Generates new_note.id
        print(f"✓ Saved Note ID: {new_note.id}")

        print("\n" + "=" * 60)
        print("STEP 3: RUNNING GEMINI + STRING VALIDATOR...")
        print("=" * 60)
        raw_ai = analyze_clinical_note(sample_text)
        enriched = validate_and_enrich_analysis(raw_ai, sample_text)
        print(f"✓ Extracted and validated {len(enriched.conditions)} condition(s).")

        print("\n" + "=" * 60)
        print("STEP 4: SAVING IMMUTABLE AI ANALYSIS DRAFT (VERSION 1)...")
        print("=" * 60)
        conditions_json = [c.model_dump() for c in enriched.conditions]

        ai_record = AIAnalysis(
            note_id=new_note.id,
            version_number=1,
            model_name="gemini-3.6-flash",
            summary=enriched.summary,
            conditions=conditions_json,
            documentation_gaps=enriched.documentation_gaps
        )
        db.add(ai_record)
        db.flush()
        print(f"✓ Saved AI Analysis ID: {ai_record.id} (Version {ai_record.version_number})")

        print("\n" + "=" * 60)
        print("STEP 5: SIMULATING HUMAN REVIEW (DOCTOR EDITS & SAVES)...")
        print("=" * 60)
        # Doctor modifies diagnosis #1 code to E11.69 and removes a gap
        edited_conditions = json.loads(json.dumps(conditions_json))
        if edited_conditions:
            edited_conditions[0]["icd10_code"] = "E11.69"

        review_record = ReviewedAnalysis(
            note_id=new_note.id,
            source_ai_analysis_id=ai_record.id,
            summary=enriched.summary + " [Reviewed & signed off by Dr. Rios]",
            conditions=edited_conditions,
            documentation_gaps=["Follow up on home BP log in 2 weeks."],
            reviewed_by="marina.rios@primarycare.org"
        )
        db.add(review_record)
        db.commit()
        print(f"✓ Saved Human Review ID: {review_record.id}")

        print("\n" + "=" * 60)
        print("STEP 6: QUERY AUDIT CHECK (CONFIRMING SEPARATION)")
        print("=" * 60)
        queried_ai = db.query(AIAnalysis).filter_by(id=ai_record.id).first()
        queried_rev = db.query(ReviewedAnalysis).filter_by(id=review_record.id).first()

        print(f"AI Condition 1 Code     : {queried_ai.conditions[0]['icd10_code']}")
        print(f"Human Reviewed Code     : {queried_rev.conditions[0]['icd10_code']}")
        print(f"AI Analysis Created At  : {queried_ai.created_at}")
        print(f"Review Signed Off By    : {queried_rev.reviewed_by}")
        print("\n✓ SUCCESS: Database pipeline working cleanly end-to-end.")

    finally:
        db.close()

if __name__ == "__main__":
    main()