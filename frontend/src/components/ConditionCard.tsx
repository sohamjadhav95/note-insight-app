import React from 'react';
import type { Condition, DocumentationStatus } from '../types';

interface Props {
    condition: Condition;
    index: number;
    onUpdate: (index: number, field: keyof Condition, value: any) => void;
    onRemove: (index: number) => void;
}

export const ConditionCard: React.FC<Props> = ({ condition, index, onUpdate, onRemove }) => {
    return (
        <div className="border border-slate-200 rounded-lg p-4 mb-3 bg-white shadow-sm hover:border-slate-300 transition-all">
            <div className="flex justify-between items-center mb-3">
                <input
                    type="text"
                    value={condition.condition_name}
                    onChange={(e) => onUpdate(index, 'condition_name', e.target.value)}
                    className="font-semibold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none w-2/3 py-0.5"
                />
                <button
                    onClick={() => onRemove(index)}
                    className="text-xs text-red-600 hover:bg-red-50 border border-red-200 rounded px-2 py-1 font-medium transition-colors"
                >
                    Reject
                </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-3 text-xs">
                <div>
                    <label className="block text-slate-500 font-semibold mb-1">ICD-10</label>
                    <input
                        type="text"
                        value={condition.icd10_code}
                        onChange={(e) => onUpdate(index, 'icd10_code', e.target.value)}
                        className="w-full border border-slate-200 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <div>
                    <label className="block text-slate-500 font-semibold mb-1">DOCUMENTATION</label>
                    <select
                        value={condition.documentation_status}
                        onChange={(e) => onUpdate(index, 'documentation_status', e.target.value as DocumentationStatus)}
                        className="w-full border border-slate-200 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                    >
                        <option value="well_documented">Well Documented</option>
                        <option value="ambiguous">Ambiguous</option>
                        <option value="mentioned_without_assessment">Mentioned w/o Plan</option>
                    </select>
                </div>

                <div>
                    <label className="block text-slate-500 font-semibold mb-1">GROUNDING</label>
                    <div className="pt-0.5">
                        {condition.is_verified ? (
                            <span className="inline-flex items-center text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5">
                                ✓ Verified Quote
                            </span>
                        ) : (
                            <span
                                title={condition.verification_issue || 'Quote mismatch'}
                                className="inline-flex items-center text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5 cursor-help"
                            >
                                ⚠️ Unverified
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 border-l-2 border-slate-300 p-2.5 rounded text-xs text-slate-700 italic">
                "{condition.evidence_quote}"
            </div>
        </div>
    );
};