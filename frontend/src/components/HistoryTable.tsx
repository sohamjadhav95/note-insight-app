import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import type { HistoryItem } from '../types';

interface Props {
  onOpenAudit: (noteId: string) => void;
  onAnalyzeNew: () => void;
  setGlobalCount: (count: number) => void;
  refreshTrigger: number;
}

export const HistoryTable: React.FC<Props> = ({ onOpenAudit, onAnalyzeNew, setGlobalCount, refreshTrigger }) => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        const res = await apiClient.get<HistoryItem[]>('/notes/history');
        setItems(res.data);
        setGlobalCount(res.data.length);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [refreshTrigger, setGlobalCount]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-5xl mx-auto overflow-hidden">
      <div className="flex justify-between items-center p-6 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800">Past Analyzed Notes</h2>
        <button 
          onClick={onAnalyzeNew}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow-sm transition-colors"
        >
          + Analyze New
        </button>
      </div>
      
      {isLoading ? (
        <div className="p-12 text-center text-slate-500">Loading history...</div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center text-slate-500">No clinical notes stored yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4 border-b border-slate-200">Date</th>
                <th className="px-6 py-4 border-b border-slate-200">Patient</th>
                <th className="px-6 py-4 border-b border-slate-200">Conditions</th>
                <th className="px-6 py-4 border-b border-slate-200">Status</th>
                <th className="px-6 py-4 border-b border-slate-200">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map(it => (
                <tr key={it.note_id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-slate-600">{it.visit_date}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{it.patient_pseudonym}</td>
                  <td className="px-6 py-4 text-slate-600">{it.condition_count} condition(s)</td>
                  <td className="px-6 py-4">
                    {it.review_status === 'reviewed' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">REVIEWED</span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">PENDING</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => onOpenAudit(it.note_id)}
                      className="text-xs font-semibold px-3 py-1.5 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Compare (AI vs Review)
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
