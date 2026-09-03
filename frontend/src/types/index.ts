export type DocumentationStatus =
    | 'well_documented'
    | 'ambiguous'
    | 'mentioned_without_assessment';

export interface Condition {
    id?: string;
    condition_name: string;
    evidence_quote: string;
    documentation_status: DocumentationStatus;
    icd10_code: string;
    confidence: number;
    is_verified: boolean;
    quote_start_idx: number | null;
    quote_end_idx: number | null;
    verification_issue?: string | null;
}

export interface AnalysisResponse {
    note_id: string;
    ai_analysis_id: string;
    version_number: number;
    patient_pseudonym: string;
    visit_date: string;
    raw_text: string;
    summary: string;
    conditions: Condition[];
    documentation_gaps: string[];
}

export interface ReviewSavePayload {
    note_id: string;
    source_ai_analysis_id: string;
    summary: string;
    conditions: Condition[];
    documentation_gaps: string[];
}

export interface HistoryItem {
    note_id: string;
    patient_pseudonym: string;
    visit_date: string;
    created_at: string;
    condition_count: number;
    review_status: 'reviewed' | 'pending';
}

export interface AuditCompareData {
    note_id: string;
    patient_pseudonym: string;
    visit_date: string;
    raw_text: string;
    ai_analysis: {
        version_number: number;
        summary: string;
        conditions: Condition[];
        documentation_gaps: string[];
        created_at?: string;
    };
    reviewed_analysis: {
        summary: string;
        conditions: Condition[];
        documentation_gaps: string[];
        reviewed_by: string;
        updated_at?: string;
    } | null;
}