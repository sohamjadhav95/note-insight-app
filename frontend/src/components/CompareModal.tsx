import React from 'react';
import type { AuditCompareData } from '../types';

interface Props {
    data: AuditCompareData | null;
    onClose: () => void;
}

export const CompareModal: React.FC<Props> = ({ data, onClose }) => {
    if (!data) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[85vh] flex flex-col shadow-xl">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="text-base font-bold text-slate-800">
                        Audit Diff: {data.patient_pseudonym} ({data.visit_date})
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg font-bold">
                        ✕
                    </button>
                </div>

                <div className="p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Machine AI Output */}
                    <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-3">
                        <h4 className="font-bold text-blue-700">Machine AI Draft (v{data.ai_analysis.version_number})</h4>
                        <div>
                            <span className="font-semibold text-slate-700">Summary:</span>
                            <p className="text-slate-600 mt-0.5">{data.ai_analysis.summary}</p>
                        </div>
                        <div>
                            <span className="font-semibold text-slate-700">Conditions ({data.ai_analysis.conditions.length}):</span>
                            <div className="space-y-1.5 mt-1">
                                {data.ai_analysis.conditions.map((c, i) => (
                                    <div key={i} className="bg-white p-2 border border-slate-200 rounded">
                                        <strong>{c.condition_name}</strong> <span className="text-slate-500">[{c.icd10_code}]</span>
                                        <p className="italic text-slate-500 text-[11px] mt-0.5">"{c.evidence_quote}"</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Clinician Review */}
                    <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-3">
                        <h4 className="font-bold text-green-700">Final Clinician Review</h4>
                        {data.reviewed_analysis ? (
                            <>
                                <div>
                                    <span className="font-semibold text-slate-700">Summary:</span>
                                    <p className="text-slate-600 mt-0.5">{data.reviewed_analysis.summary}</p>
                                </div>
                                <div>
                                    <span className="font-semibold text-slate-700">Conditions ({data.reviewed_analysis.conditions.length}):</span>
                                    <div className="space-y-1.5 mt-1">
                                        {data.reviewed_analysis.conditions.map((c, i) => (
                                            <div key={i} className="bg-white p-2 border border-slate-200 rounded">
                                                <strong className="text-green-800">{c.condition_name}</strong> <span className="text-slate-500">[{c.icd10_code}]</span>
                                                <p className="italic text-slate-500 text-[11px] mt-0.5">"{c.evidence_quote}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-200">
                                    Signed off by: {data.reviewed_analysis.reviewed_by}
                                </div>
                            </>
                        ) : (
                            <p className="text-amber-600 font-medium pt-4">⚠️ No human review has been submitted yet. Note is pending.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};