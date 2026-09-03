import React from 'react';

interface Props {
  currentTab: 'submit' | 'history';
  onTabChange: (tab: 'submit' | 'history') => void;
  historyCount: number;
  userEmail?: string | null;
  onLogout?: () => void;
}

export const Header: React.FC<Props> = ({ currentTab, onTabChange, historyCount, userEmail, onLogout }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-3 flex justify-between items-center">
        <div className="font-bold text-lg text-slate-900 flex items-center gap-2 tracking-tight">
          <span className="text-xl">🩺</span> Note Insight
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => onTabChange('submit')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
                currentTab === 'submit'
                  ? 'text-blue-600 bg-blue-50 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              New Analysis
            </button>
            <button
              onClick={() => onTabChange('history')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
                currentTab === 'history'
                  ? 'text-blue-600 bg-blue-50 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              History 
              <span className="ml-1.5 bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-xs">
                {historyCount}
              </span>
            </button>
          </div>
          {userEmail && (
            <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
              <span className="text-xs font-semibold text-slate-500">{userEmail}</span>
              <button
                onClick={onLogout}
                className="text-xs font-bold text-red-600 hover:text-red-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
