import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number | undefined, props: React.SVGProps<SVGSVGElement>) => ({
  width: size ?? 18,
  height: size ?? 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
});

export const LogoMark: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 26, p)} stroke="none" fill="currentColor">
    <path d="M7 3h7.5L20 8.5V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path
      d="M8 14.5h2l1.2-2.8 1.8 5 1.4-2.2H17"
      fill="none"
      stroke="#09090b"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconCalendar: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
  </svg>
);

export const IconNotes: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M7 3.5h7l5 5V19a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" />
    <path d="M14 3.5V8.5h5M9 13h6M9 16.5h4" />
  </svg>
);

export const IconCheckCircle: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.5 12.3 2.4 2.4 4.6-5" />
  </svg>
);

export const IconClock: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const IconPulse: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
  </svg>
);

export const IconArrowUp: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 12, { ...p, strokeWidth: 2.25 })}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 16, p)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const IconChevronDown: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 16, p)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 16, { ...p, strokeWidth: 2 })}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 16, { ...p, strokeWidth: 2 })}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconCompare: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M8 4v16M16 4v16" />
    <path d="M4 8l4-4 4 4M20 16l-4 4-4-4" />
  </svg>
);

export const IconSave: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M5 4.5h11l3 3V19a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 5 19V4.5Z" />
    <path d="M8 4.5v5h7v-5M8 20.5v-6h8v6" />
  </svg>
);

export const IconSparkle: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7L4.5 10.9 10.1 9 12 3.5Z" />
    <path d="M18.5 3.5v3M20 5h-3" />
  </svg>
);

export const IconWarning: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M12 4 3 19.5h18L12 4Z" />
    <path d="M12 10v4.2M12 17h.01" />
  </svg>
);

export const IconShield: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-2.5Z" />
    <path d="m9 12 2.2 2.2L15.2 10" />
  </svg>
);

export const IconLogout: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10" />
    <path d="M14 8l4 4-4 4M18 12H9.5" />
  </svg>
);

export const IconSpinner: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size ?? 16, { ...p, className: `animate-spin ${p.className ?? ''}` })}>
    <circle cx="12" cy="12" r="9" opacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" />
  </svg>
);

export const IconTrash: React.FC<IconProps> = ({ size, ...p }) => (
  <svg {...base(size, p)}>
    <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L17 7" />
  </svg>
);

