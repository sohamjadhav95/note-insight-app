import React from 'react';
import type { Condition } from '../types';

interface Props {
    rawText: string;
    conditions: Condition[];
}

export const HighlightedViewer: React.FC<Props> = ({ rawText, conditions }) => {
    if (!rawText) return <p className="text-gray-400 italic">No clinical narrative available.</p>;

    // Filter and sort verified spans
    const spans = conditions
        .filter(
            (c) =>
                c.is_verified &&
                typeof c.quote_start_idx === 'number' &&
                typeof c.quote_end_idx === 'number' &&
                c.quote_start_idx >= 0 &&
                c.quote_end_idx <= rawText.length &&
                c.quote_start_idx < c.quote_end_idx
        )
        .sort((a, b) => (a.quote_start_idx as number) - (b.quote_start_idx as number));

    const segments: React.ReactNode[] = [];
    let cursor = 0;

    spans.forEach((span, i) => {
        const start = span.quote_start_idx as number;
        const end = span.quote_end_idx as number;

        if (start >= cursor) {
            if (start > cursor) {
                segments.push(rawText.substring(cursor, start));
            }
            segments.push(
                <mark
                    key={`hl-${i}`}
                    title={`Evidence for: ${span.condition_name} [${span.icd10_code}]`}
                    className="bg-yellow-200 text-yellow-900 border-b-2 border-yellow-500 px-1 py-0.5 rounded cursor-help font-medium hover:bg-yellow-300 transition-colors"
                >
                    {rawText.substring(start, end)}
                </mark>
            );
            cursor = end;
        }
    });

    if (cursor < rawText.length) {
        segments.push(rawText.substring(cursor));
    }

    return (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap max-h-[580px] overflow-y-auto">
            {segments}
        </div>
    );
};