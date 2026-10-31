import React from 'react';
import type { Condition } from '../types';

interface Props {
    rawText: string;
    conditions: Condition[];
}

export const HighlightedViewer: React.FC<Props> = ({ rawText, conditions }) => {
    if (!rawText) return <p className="text-sm italic text-neutral-400">No clinical narrative available.</p>;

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
                    className="rounded-md bg-brand-100 px-1 py-0.5 font-medium text-brand-700 shadow-[inset_0_-2px_0_0_theme(colors.brand.400)] cursor-help transition-colors hover:bg-brand-200"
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
        <div className="rounded-2xl bg-neutral-50 p-5 text-[13.5px] leading-7 text-neutral-700 whitespace-pre-wrap max-h-[620px] overflow-y-auto">
            {segments}
        </div>
    );
};