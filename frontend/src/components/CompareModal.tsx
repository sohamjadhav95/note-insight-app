import React from 'react';
import type { AuditCompareData, Condition } from '../types';
import { IconClose, IconWarning } from './icons';
import { Avatar } from './ui';

interface Props {
    data: AuditCompareData | null;
    onClose: () => void;
}

const ConditionRow: React.FC<{ c: Condition; accent: string }> = ({ c, accent }) => (
    <div className="rounded-xl bg-white p-3">
        <strong className={`text-[13px] font-semibold ${accent}`}>{c.condition_name}</strong>{' '}
        <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-500">{c.icd10_code}</span>
        <p className="mt-1.5 text-[11.5px] italic leading-relaxed text-neutral-500">"{c.evidence_quote}"</p>
    </div>
);

export const CompareModal: React.FC<Props> = ({ data, onClose }) => {
    if (!data) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] bg-white shadow-pop">
                <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <Avatar name={data.patient_pseudonym} size={38} />
                        <h3 className="text-[16px] font-semibold tracking-tight text-neutral-900">
                            Audit Diff: {data.patient_pseudonym}{' '}
                            <span className="font-normal text-neutral-500">({data.visit_date})</span>
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        title="Close"
                        className="rounded-full bg-neutral-100 p-2 text-neutral-500 transition hover:bg-neutral-200 hover:text-neutral-800"
                    >
                        <IconClose size={16} />
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 overflow-y-auto p-5 text-xs md:grid-cols-2">
                    {/* Machine AI Output */}
                    <div className="space-y-4 rounded-2xl bg-brand-50/70 p-4">
                        <h4 className="text-sm font-semibold text-brand-700">Machine AI Draft (v{data.ai_analysis.version_number})</h4>
                        <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Summary</span>
                            <p className="mt-1 text-[13px] leading-relaxed text-neutral-700">{data.ai_analysis.summary}</p>
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                                Conditions ({data.ai_analysis.conditions.length})
                            </span>
                            <div className="mt-2 space-y-2">
                                {data.ai_analysis.conditions.map((c, i) => (
                                    <ConditionRow key={i} c={c} accent="text-neutral-900" />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Clinician Review */}
                    <div className="space-y-4 rounded-2xl bg-mint-50/70 p-4">
                        <h4 className="text-sm font-semibold text-mint-700">Final Clinician Review</h4>
                        {data.reviewed_analysis ? (
                            <>
                                <div>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Summary</span>
                                    <p className="mt-1 text-[13px] leading-relaxed text-neutral-700">{data.reviewed_analysis.summary}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                                        Conditions ({data.reviewed_analysis.conditions.length})
                                    </span>
                                    <div className="mt-2 space-y-2">
                                        {data.reviewed_analysis.conditions.map((c, i) => (
                                            <ConditionRow key={i} c={c} accent="text-mint-700" />
                                        ))}
                                    </div>
                                </div>
                                <div className="border-t border-mint-100 pt-3 text-[11px] text-neutral-500">
                                    Signed off by: <span className="font-medium text-neutral-700">{data.reviewed_analysis.reviewed_by}</span>
                                </div>
                            </>
                        ) : (
                            <p className="flex items-start gap-2 rounded-xl bg-peach-50 p-3 text-[13px] font-medium text-peach-700">
                                <IconWarning size={16} className="mt-0.5 shrink-0" />
                                No human review has been submitted yet. Note is pending.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
