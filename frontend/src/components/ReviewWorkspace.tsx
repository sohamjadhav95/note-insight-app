import React, { useState } from 'react';
import type { AnalysisResponse, Condition } from '../types';
import { HighlightedViewer } from './HighlightedViewer';
import { ConditionCard } from './ConditionCard';
import { Avatar, CardHeader, Pill } from './ui';
import { IconClose, IconPlus, IconSave, IconSpinner, IconWarning } from './icons';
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
        <div className="space-y-3 sm:space-y-4">
            <div className="card flex flex-wrap justify-between items-center gap-4 px-6 py-5">
                <div className="flex items-center gap-4">
                    <Avatar name={data.patient_pseudonym} size={46} />
                    <div>
                        <h2 className="text-[17px] font-semibold tracking-tight text-neutral-900">Clinical Review Workspace</h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                            <span>Patient: <span className="font-medium text-neutral-800">{data.patient_pseudonym}</span></span>
                            <span className="text-neutral-300">•</span>
                            <span>Encounter Date: {data.visit_date}</span>
                            <Pill tone="brand">Version v{data.version_number}</Pill>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={onCancel} className="btn-ghost py-2">
                        Discard
                    </button>
                    <button onClick={handleSave} disabled={isSaving} className="btn-primary py-2">
                        {isSaving ? <><IconSpinner /> Saving...</> : <><IconSave size={16} /> Save Reviewed Analysis</>}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-start">
                {/* Left: Highlighted Source */}
                <div className="card p-6 space-y-4 lg:sticky lg:top-4">
                    <CardHeader title="Source Narrative" />
                    <p className="-mt-2 text-xs text-neutral-500">Verbatim evidence grounded</p>
                    <HighlightedViewer rawText={data.raw_text} conditions={conditions} />
                </div>

                {/* Right: Editable Workspace */}
                <div className="space-y-3 sm:space-y-4">
                    <div className="card p-6">
                        <CardHeader title="Encounter Summary" />
                        <textarea
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            className="field mt-4 min-h-[130px] leading-relaxed"
                        />
                    </div>

                    <div className="card p-6">
                        <div className="mb-4">
                            <CardHeader
                                title="Extracted Conditions"
                                count={conditions.length}
                                action={
                                    <button onClick={handleAddCondition} className="btn-brand px-3 py-1.5 text-xs">
                                        <IconPlus size={14} /> Add Condition
                                    </button>
                                }
                            />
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

                    <div className="card p-6">
                        <div className="mb-4">
                            <CardHeader
                                title="Documentation Gaps"
                                count={gaps.length}
                                action={
                                    <button
                                        onClick={() => setGaps([...gaps, 'Clarify active treatment or management plan.'])}
                                        className="btn-brand px-3 py-1.5 text-xs"
                                    >
                                        <IconPlus size={14} /> Add Gap
                                    </button>
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            {gaps.map((gap, idx) => (
                                <div key={idx} className="flex gap-2 items-center rounded-xl bg-peach-50/70 p-2 pl-3">
                                    <IconWarning size={16} className="shrink-0 text-peach-600" />
                                    <input
                                        type="text"
                                        value={gap}
                                        onChange={(e) => {
                                            const updated = [...gaps];
                                            updated[idx] = e.target.value;
                                            setGaps(updated);
                                        }}
                                        className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1.5 text-sm text-neutral-800 outline-none transition focus:bg-white focus:ring-4 focus:ring-peach-100"
                                    />
                                    <button
                                        onClick={() => setGaps(gaps.filter((_, i) => i !== idx))}
                                        title="Remove gap"
                                        className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white hover:text-rose-500"
                                    >
                                        <IconClose size={14} />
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
