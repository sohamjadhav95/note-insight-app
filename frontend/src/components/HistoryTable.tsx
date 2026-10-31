import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import type { HistoryItem } from '../types';
import { IconCompare, IconPlus } from './icons';
import { Avatar, CardHeader, ReviewPill } from './ui';

interface Props {
  onOpenAudit: (noteId: string) => void;
  onAnalyzeNew: () => void;
  setGlobalCount: (count: number) => void;
  onItemsLoaded?: (items: HistoryItem[]) => void;
  refreshTrigger: number;
}

export const HistoryTable: React.FC<Props> = ({ onOpenAudit, onAnalyzeNew, setGlobalCount, onItemsLoaded, refreshTrigger }) => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        const res = await apiClient.get<HistoryItem[]>('/notes/history');
        setItems(res.data);
        setGlobalCount(res.data.length);
        onItemsLoaded?.(res.data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [refreshTrigger, setGlobalCount, onItemsLoaded]);

  return (
    <div className="card max-w-5xl mx-auto overflow-hidden">
      <div className="p-6 sm:px-8 sm:pt-7 pb-4">
        <CardHeader
          title="Past Analyzed Notes"
          count={isLoading ? undefined : items.length}
          action={
            <button onClick={onAnalyzeNew} className="btn-brand py-2">
              <IconPlus size={15} /> Analyze New
            </button>
          }
        />
      </div>

      {isLoading ? (
        <div className="p-14 text-center text-sm text-neutral-500">Loading history...</div>
      ) : items.length === 0 ? (
        <div className="p-14 text-center text-sm text-neutral-500">No clinical notes stored yet.</div>
      ) : (
        <div className="overflow-x-auto px-3 pb-3 sm:px-5 sm:pb-5">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Conditions</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.note_id} className="group border-t border-neutral-100 transition-colors hover:bg-neutral-50">
                  <td className="px-4 py-3.5 text-neutral-500 whitespace-nowrap">{it.visit_date}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={it.patient_pseudonym} size={34} />
                      <span className="font-medium text-neutral-900">{it.patient_pseudonym}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-neutral-600">{it.condition_count} condition(s)</td>
                  <td className="px-4 py-3.5">
                    <ReviewPill status={it.review_status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => onOpenAudit(it.note_id)} className="btn-brand px-3 py-1.5 text-xs">
                      <IconCompare size={14} /> Compare (AI vs Review)
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
