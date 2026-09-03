import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Header } from './components/Header';
import { SubmitForm } from './components/SubmitForm';
import { HistoryTable } from './components/HistoryTable';
import { ReviewWorkspace } from './components/ReviewWorkspace';
import { CompareModal } from './components/CompareModal';
import type { AnalysisResponse, AuditCompareData } from './types';
import apiClient from './api/client';

const MainApp: React.FC = () => {
  const { user, loading, logout } = useAuth();
  
  const [currentTab, setCurrentTab] = useState<'submit' | 'history'>('submit');
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisResponse | null>(null);
  
  const [historyCount, setHistoryCount] = useState(0);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  
  const [auditData, setAuditData] = useState<AuditCompareData | null>(null);

  useEffect(() => {
    if (user) {
      apiClient.get<any[]>('/notes/history')
        .then(res => setHistoryCount(res.data.length))
        .catch(err => console.error('Failed to fetch initial history count', err));
    }
  }, [user, historyRefresh]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-mono text-sm text-slate-500">
        Loading clinician credentials...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const handleAnalyzeSuccess = (data: AnalysisResponse) => {
    setActiveAnalysis(data);
    setHistoryRefresh(prev => prev + 1);
  };

  const handleReviewSaved = () => {
    setActiveAnalysis(null);
    setCurrentTab('history');
    setHistoryRefresh(prev => prev + 1);
  };

  const openAuditModal = async (noteId: string) => {
    try {
      const res = await apiClient.get<AuditCompareData>(`/notes/${noteId}/audit`);
      setAuditData(res.data);
    } catch (err: any) {
      alert("Error loading audit diff: " + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-16">
      <Header 
        currentTab={activeAnalysis ? 'submit' : currentTab} 
        onTabChange={(tab) => {
          setCurrentTab(tab);
          if (tab === 'history') setActiveAnalysis(null);
        }} 
        historyCount={historyCount}
        userEmail={user.email}
        onLogout={logout}
      />

      <main className="max-w-6xl mx-auto px-6 pt-8">
        {activeAnalysis ? (
          <div>
            <ReviewWorkspace 
              data={activeAnalysis} 
              onSaved={handleReviewSaved} 
              onCancel={() => setActiveAnalysis(null)} 
            />
          </div>
        ) : currentTab === 'submit' ? (
          <div>
            <SubmitForm onAnalyzeSuccess={handleAnalyzeSuccess} />
          </div>
        ) : (
          <div>
            <HistoryTable 
              onOpenAudit={openAuditModal} 
              onAnalyzeNew={() => setCurrentTab('submit')}
              setGlobalCount={setHistoryCount}
              refreshTrigger={historyRefresh}
            />
          </div>
        )}
      </main>

      {auditData && (
        <CompareModal 
          data={auditData} 
          onClose={() => setAuditData(null)} 
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
