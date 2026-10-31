import React, { useState, useEffect } from 'react';
import apiClient from '../api/client';
import type { AnalysisResponse } from '../types';
import { IconShield, IconSparkle, IconSpinner } from './icons';
import { CardHeader } from './ui';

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
    <div className="card p-6 sm:p-8 max-w-4xl mx-auto">
      <CardHeader title="Paste Clinical Note Narrative" />

      <form onSubmit={handleAnalyze} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Patient Pseudonym</label>
            <input
              type="text"
              value={pseudonym}
              onChange={(e) => setPseudonym(e.target.value)}
              className="field"
              required
            />
          </div>
          <div>
            <label className="field-label">Visit Date</label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="field"
              required
            />
          </div>
        </div>

        <div>
          <label className="field-label">Clinical SOAP Note</label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste free-text clinical note here..."
            className="field min-h-[240px] py-3 leading-relaxed resize-y"
            required
          />
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <IconShield size={15} className="text-mint-600" />
            Connected live to FastAPI + Neon Postgres
          </span>
          <button type="submit" disabled={isSubmitting} className="btn-primary px-6">
            {isSubmitting ? (
              <>
                <IconSpinner />
                Analyzing with Gemini...
              </>
            ) : (
              <>
                <IconSparkle size={16} />
                Run AI Clinical Analysis
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
