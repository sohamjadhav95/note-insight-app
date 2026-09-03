import React, { useState } from 'react';
import type { AnalysisResponse, Condition } from '../types';
import { HighlightedViewer } from './HighlightedViewer';
import { ConditionCard } from './ConditionCard';
import apiClient from '../api/client';

interface Props {
    data: AnalysisResponse;
    onSaved: () => void;
    onCancel: () => void;
}

export const ReviewWorkspace: React.FC<Props> = ({ data, onSaved, onCancel }) => {
    const [summary, setSummary] = useState(data.summary);
    const [conditions, setConditions] = useState<Condition[]>(data.conditions);
    const [gaps, setGaps] = useState<string[]>(data.documentation_gaps);
    const [isSaving, setIsSaving] = useState(false);

    const handleUpdateCondition = (index: number, field: keyof Condition, val: any) => {
        const updated = [...conditions];
        updated[index] = { ...updated[index], [field]: val };
        setConditions(updated);
    };

    const handleRemoveCondition = (index: number) => {
        setConditions(conditions.filter((_, i) => i !== index));
    };

    const handleAddCondition = () => {
        setConditions([
            ...conditions,
            {
                condition_name: 'New Clinical Condition',
                evidence_quote: 'Clinician manual addition',
                documentation_status: 'well_documented',
                icd10_code: 'R69',
                confidence: 1.0,
                is_verified: false,
                quote_start_idx: null,
                quote_end_idx: null,
            },
        ]);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await apiClient.post('/reviews/save', {
                note_id: data.note_id,
                source_ai_analysis_id: data.ai_analysis_id,
                summary,
                conditions,
                documentation_gaps: gaps,
            });
            alert('Human review successfully recorded.');
            onSaved();
        } catch (err: any) {
            alert('Error saving review: ' + (err.response?.data?.detail || err.message));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-slate-200">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Clinical Review Workspace</h2>
                    <p className="text-xs text-slate-500">
                        Patient: <span className="font-semibold text-slate-800">{data.patient_pseudonym}</span> | Encounter Date: {data.visit_date} | Version: v{data.version_number}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={onCancel} className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded hover:bg-slate-50">
                        Discard
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-4 py-1.5 text-xs font-semibold bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                    >
                        {isSaving ? 'Saving...' : '💾 Save Reviewed Analysis'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                {/* Left: Highlighted Source */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-slate-800">Source Narrative (Verbatim Evidence Grounded)</h3>
                    <HighlightedViewer rawText={data.raw_text} conditions={conditions} />
                </div>

                {/* Right: Editable Workspace */}
                <div className="space-y-4">
                    <div className="bg-white border border-slate-200 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-slate-800 mb-2">Encounter Summary</h3>
                        <textarea
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            className="w-full text-xs p-2 border border-slate-200 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none min-h-[70px]"
                        />
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-sm font-semibold text-slate-800">Extracted Conditions ({conditions.length})</h3>
                            <button onClick={handleAddCondition} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
                                + Add Condition
                            </button>
                        </div>
                        {conditions.map((cond, idx) => (
                            <ConditionCard
                                key={idx}
                                index={idx}
                                condition={cond}
                                onUpdate={handleUpdateCondition}
                                onRemove={handleRemoveCondition}
                            />
                        ))}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-sm font-semibold text-slate-800">Documentation Gaps ({gaps.length})</h3>
                            <button
                                onClick={() => setGaps([...gaps, 'Clarify active treatment or management plan.'])}
                                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                            >
                                + Add Gap
                            </button>
                        </div>
                        <div className="space-y-2">
                            {gaps.map((gap, idx) => (
                                <div key={idx} className="flex gap-2 items-center text-xs">
                                    <span className="text-amber-500">⚠️</span>
                                    <input
                                        type="text"
                                        value={gap}
                                        onChange={(e) => {
                                            const updated = [...gaps];
                                            updated[idx] = e.target.value;
                                            setGaps(updated);
                                        }}
                                        className="w-full border border-slate-200 rounded px-2 py-1"
                                    />
                                    <button
                                        onClick={() => setGaps(gaps.filter((_, i) => i !== idx))}
                                        className="text-slate-400 hover:text-red-500 px-1"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};