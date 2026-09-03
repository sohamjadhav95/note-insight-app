import React, { useState, useEffect } from 'react';
import apiClient from '../api/client';
import type { AnalysisResponse } from '../types';

interface Props {
  onAnalyzeSuccess: (data: AnalysisResponse) => void;
}

export const SubmitForm: React.FC<Props> = ({ onAnalyzeSuccess }) => {
  const [pseudonym, setPseudonym] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [rawText, setRawText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVisitDate(new Date().toISOString().split("T")[0]);
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await apiClient.post<AnalysisResponse>('/notes/submit-and-analyze', {
        patient_pseudonym: pseudonym,
        visit_date: visitDate,
        raw_text: rawText
      });
      onAnalyzeSuccess(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-slate-800">1. Paste Clinical Note Narrative</h2>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Patient Pseudonym</label>
            <input 
              type="text" 
              value={pseudonym} 
              onChange={(e) => setPseudonym(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Visit Date</label>
            <input 
              type="date" 
              value={visitDate} 
              onChange={(e) => setVisitDate(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
              required 
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Clinical SOAP Note</label>
          <textarea 
            value={rawText} 
            onChange={(e) => setRawText(e.target.value)} 
            placeholder="Paste free-text clinical note here..." 
            className="w-full px-3 py-3 border border-slate-300 rounded-lg text-sm min-h-[200px] focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-y"
            required 
          />
        </div>

        {error && <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm">{error}</div>}

        <div className="flex justify-between items-center pt-2">
          <span className="text-xs text-slate-500 font-medium">Connected live to FastAPI + Neon Postgres</span>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Analyzing with Gemini...
              </>
            ) : (
              'Run AI Clinical Analysis'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
