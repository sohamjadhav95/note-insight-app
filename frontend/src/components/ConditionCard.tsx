import React from 'react';
import type { Condition, DocumentationStatus } from '../types';
import { IconCheckCircle, IconClose, IconWarning } from './icons';

interface Props {
    condition: Condition;
    index: number;
    onUpdate: (index: number, field: keyof Condition, value: any) => void;
    onRemove: (index: number) => void;
}

export const ConditionCard: React.FC<Props> = ({ condition, index, onUpdate, onRemove }) => {
    return (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 mb-3 transition-colors hover:border-neutral-300">
            <div className="flex justify-between items-center gap-3 mb-4">
                <input
                    type="text"
                    value={condition.condition_name}
                    onChange={(e) => onUpdate(index, 'condition_name', e.target.value)}
                    className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1 -mx-2 text-[15px] font-semibold text-neutral-900 outline-none transition hover:bg-white focus:bg-white focus:ring-4 focus:ring-brand-100"
                />
                <button
                    onClick={() => onRemove(index)}
                    className="btn-danger px-2.5 py-1 text-xs"
                >
                    <IconClose size={12} /> Reject
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div>
                    <label className="field-label">ICD-10</label>
                    <input
                        type="text"
                        value={condition.icd10_code}
                        onChange={(e) => onUpdate(index, 'icd10_code', e.target.value)}
                        className="field py-1.5"
                    />
                </div>

                <div>
                    <label className="field-label">Documentation</label>
                    <select
                        value={condition.documentation_status}
                        onChange={(e) => onUpdate(index, 'documentation_status', e.target.value as DocumentationStatus)}
                        className="field py-1.5"
                    >
                        <option value="well_documented">Well Documented</option>
                        <option value="ambiguous">Ambiguous</option>
                        <option value="mentioned_without_assessment">Mentioned w/o Plan</option>
                    </select>
                </div>

                <div>
                    <label className="field-label">Grounding</label>
                    <div className="pt-1">
                        {condition.is_verified ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-mint-50 px-2.5 py-1 text-xs font-medium text-mint-700">
                                <IconCheckCircle size={14} /> Verified Quote
                            </span>
                        ) : (
                            <span
                                title={condition.verification_issue || 'Quote mismatch'}
                                className="inline-flex items-center gap-1 rounded-full bg-peach-50 px-2.5 py-1 text-xs font-medium text-peach-700 cursor-help"
                            >
                                <IconWarning size={14} /> Unverified
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-xl border-l-[3px] border-brand-300 bg-white px-3.5 py-2.5 text-xs italic leading-relaxed text-neutral-600">
                "{condition.evidence_quote}"
            </div>
        </div>
    );
};
