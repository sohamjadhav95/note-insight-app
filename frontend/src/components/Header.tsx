import React, { useMemo } from 'react';
import type { HistoryItem } from '../types';
import {
  IconArrowUp,
  IconCheckCircle,
  IconClock,
  IconLogout,
  IconNotes,
  IconPulse,
  LogoMark,
} from './icons';
import { Avatar } from './ui';

type Tab = 'submit' | 'history';

interface Props {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
  historyCount: number;
  historyItems: HistoryItem[];
  userEmail?: string | null;
  onLogout?: () => void;
  reviewing?: boolean;
}

const prettyName = (email?: string | null) => {
  if (!email) return 'Clinician';
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return local
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ') || 'Clinician';
};

const HEADLINES: Record<'submit' | 'history' | 'review', { pill: string; text: string }> = {
  submit: { pill: 'New analysis', text: 'Turn a clinical note into structured insight.' },
  history: { pill: 'Audit trail', text: "Here's what's happening in your documentation today." },
  review: { pill: 'Clinical review', text: 'Verify the findings before they are signed off.' },
};

export const Header: React.FC<Props> = ({
  currentTab,
  onTabChange,
  historyCount,
  historyItems,
  userEmail,
  onLogout,
  reviewing,
}) => {
  const name = prettyName(userEmail);

  const stats = useMemo(() => {
    const total = historyItems.length;
    const reviewed = historyItems.filter((i) => i.review_status === 'reviewed').length;
    const pending = total - reviewed;
    const conditions = historyItems.reduce((n, i) => n + (i.condition_count || 0), 0);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const thisWeek = historyItems.filter((i) => {
      const t = Date.parse(i.created_at);
      return !Number.isNaN(t) && t >= weekAgo;
    }).length;
    const rate = total ? Math.round((reviewed / total) * 100) : 0;
    const avg = total ? (conditions / total).toFixed(1) : '0';
    return { total, reviewed, pending, conditions, thisWeek, rate, avg };
  }, [historyItems]);

  const headline = HEADLINES[reviewing ? 'review' : currentTab];

  const tabClass = (active: boolean) =>
    `relative px-1 pb-2 pt-1 text-sm font-medium transition-colors ${
      active ? 'text-white' : 'text-white/55 hover:text-white/90'
    }`;

  return (
    <header className="p-3 sm:p-4 pb-0">
      <div className="silk rounded-[28px] text-white">
        {/* Nav */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 pt-5 sm:px-9 sm:pt-6">
          <div className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
            <LogoMark /> Note Insight
          </div>

          <nav className="order-3 flex w-full items-center justify-center gap-7 sm:order-none sm:w-auto" aria-label="Primary">
            <button
              onClick={() => onTabChange('submit')}
              className={tabClass(currentTab === 'submit')}
              aria-current={currentTab === 'submit' ? 'page' : undefined}
            >
              New Analysis
              {currentTab === 'submit' && (
                <span className="absolute inset-x-0 -bottom-px h-px bg-white" />
              )}
            </button>
            <button
              onClick={() => onTabChange('history')}
              className={tabClass(currentTab === 'history')}
              aria-current={currentTab === 'history' ? 'page' : undefined}
            >
              History
              <span className="ml-1.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] font-semibold text-white/90">
                {historyCount}
              </span>
              {currentTab === 'history' && (
                <span className="absolute inset-x-0 -bottom-px h-px bg-white" />
              )}
            </button>
          </nav>

          {userEmail && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right leading-tight sm:block">
                <div className="text-sm font-medium">{name}</div>
                <div className="max-w-[180px] truncate text-xs text-white/50">{userEmail}</div>
              </div>
              <Avatar name={name} size={38} className="ring-2 ring-white/20" />
              <button
                onClick={onLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 transition hover:bg-white/20"
              >
                <IconLogout size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Hero */}
        <div className="grid items-end gap-8 px-6 pb-7 pt-10 sm:px-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[13px] text-white/90 backdrop-blur">
              Welcome back, {name.split(' ')[0]}!
              <span className="h-1 w-1 rounded-full bg-white/40" />
              <span className="text-white/55">{headline.pill}</span>
            </span>
            <h1 className="mt-5 max-w-md text-[30px] font-semibold leading-[1.12] tracking-tight sm:text-[38px]">
              {headline.text}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              icon={<IconNotes size={17} />}
              iconTone="bg-brand-500/25 text-brand-200"
              value={stats.total}
              label="Notes analyzed"
              foot={`${stats.thisWeek} in the last 7 days`}
              up={stats.thisWeek > 0}
            />
            <StatCard
              icon={<IconCheckCircle size={17} />}
              iconTone="bg-mint-600/30 text-mint-200"
              value={stats.reviewed}
              label="Reviewed by clinician"
              foot={`${stats.rate}% review rate`}
              up={stats.rate >= 50}
            />
            <StatCard
              icon={<IconClock size={17} />}
              iconTone="bg-peach-600/30 text-peach-200"
              value={stats.pending}
              label="Awaiting review"
              foot={stats.pending === 0 ? 'All caught up' : 'Needs sign-off'}
              up={stats.pending === 0}
            />
            <StatCard
              icon={<IconPulse size={17} />}
              iconTone="bg-white/15 text-white/85"
              value={stats.conditions}
              label="Conditions extracted"
              foot={`${stats.avg} avg per note`}
              up={stats.conditions > 0}
            />
          </div>
        </div>
      </div>
    </header>
  );
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  iconTone: string;
  value: number;
  label: string;
  foot: string;
  up?: boolean;
}> = ({ icon, iconTone, value, label, foot, up }) => (
  <div className="glass flex flex-col justify-between rounded-2xl p-4">
    <div className="flex items-start justify-between">
      <span className="text-[34px] font-semibold leading-none tracking-tight">{value}</span>
      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${iconTone}`}>{icon}</span>
    </div>
    <div className="mt-4 text-[15px] font-medium leading-snug text-white/90">{label}</div>
    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-white/50">
      {up && <IconArrowUp className="text-emerald-400" />}
      <span>{foot}</span>
    </div>
  </div>
);
