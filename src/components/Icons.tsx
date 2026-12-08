// Navigation/action icons (spec §7). Stroke icons that inherit currentColor; decorative, so aria-hidden.
import React from 'react';

type IconName = 'score' | 'table' | 'championship' | 'shield' | 'tournament' | 'fixtures' | 'results' | 'menu' | 'close';

const PATHS: Record<IconName, React.ReactNode> = {
  // Target with a dart
  score: (
    <>
      <circle cx="11" cy="13" r="8" />
      <circle cx="11" cy="13" r="4" />
      <circle cx="11" cy="13" r="0.8" fill="currentColor" />
      <path d="M11 13 20 4M17 4h3v3" />
    </>
  ),
  table: <path d="M4 5h16M4 10h16M4 15h16M4 20h16M9 5v15" />,
  championship: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9 17h6" />
    </>
  ),
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z M9 12l2 2 4-4" />,
  tournament: <path d="M4 5h4v4H4zM4 15h4v4H4zM8 7h3v10H8M11 12h4M15 10h5v4h-5z" />,
  fixtures: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  results: <path d="M4 12.5 9 17.5 20 6.5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

export default function Icon({ name, className = 'w-5 h-5' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/** MP Mess Darts logo lockup using the supplied championship dartboard artwork. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/mp-mess-darts-mark.jpg"
        alt="MP Mess Darts dartboard logo"
        className="h-10 w-[58px] shrink-0 rounded-md object-cover object-center"
      />
      <span className="leading-none">
        <span className="block text-[15px] font-extrabold tracking-tight text-snow">MP MESS</span>
        <span className="block text-[11px] font-bold tracking-[0.28em] text-gold-400">DARTS</span>
      </span>
    </span>
  );
}
