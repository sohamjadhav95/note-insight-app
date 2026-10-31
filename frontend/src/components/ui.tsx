import React from 'react';

/* ------------------------------------------------------------------ */
/* Avatar — initials on a soft pastel tile, colour derived from name   */
/* ------------------------------------------------------------------ */

const AVATAR_TONES = [
  'bg-brand-100 text-brand-700',
  'bg-mint-100 text-mint-700',
  'bg-peach-100 text-peach-700',
  'bg-lilac-100 text-lilac-600',
  'bg-rose-100 text-rose-600',
  'bg-sky-100 text-sky-700',
];

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

export const initialsOf = (name: string) => {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const Avatar: React.FC<{ name: string; size?: number; className?: string }> = ({
  name,
  size = 40,
  className = '',
}) => (
  <span
    className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${
      AVATAR_TONES[hash(name) % AVATAR_TONES.length]
    } ${className}`}
    style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    aria-hidden
  >
    {initialsOf(name)}
  </span>
);

/* ------------------------------------------------------------------ */
/* Pills                                                               */
/* ------------------------------------------------------------------ */

type Tone = 'brand' | 'mint' | 'peach' | 'lilac' | 'neutral';

const PILL_TONES: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-600',
  mint: 'bg-mint-50 text-mint-700',
  peach: 'bg-peach-50 text-peach-700',
  lilac: 'bg-lilac-50 text-lilac-600',
  neutral: 'bg-neutral-100 text-neutral-600',
};

export const Pill: React.FC<{
  tone?: Tone;
  children: React.ReactNode;
  title?: string;
  className?: string;
}> = ({ tone = 'neutral', children, title, className = '' }) => (
  <span
    title={title}
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${PILL_TONES[tone]} ${className}`}
  >
    {children}
  </span>
);

export const ReviewPill: React.FC<{ status: 'reviewed' | 'pending' }> = ({ status }) =>
  status === 'reviewed' ? <Pill tone="mint">Reviewed</Pill> : <Pill tone="peach">Pending</Pill>;

/* ------------------------------------------------------------------ */
/* Card header used by every white panel                               */
/* ------------------------------------------------------------------ */

export const CardHeader: React.FC<{
  title: string;
  count?: number | string;
  action?: React.ReactNode;
}> = ({ title, count, action }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <h2 className="text-[17px] font-semibold tracking-tight text-neutral-900">{title}</h2>
      {count !== undefined && (
        <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-600">
          {count}
        </span>
      )}
    </div>
    {action}
  </div>
);

