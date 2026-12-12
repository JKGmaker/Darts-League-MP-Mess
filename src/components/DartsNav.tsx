'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Player } from '@/types';
import ScoreButton from './ScoreButton';
import Icon, { Logo } from './Icons';

const LINKS = [
  { href: '/darts#table', label: 'League' },
  { href: '/darts#fixtures', label: 'Fixtures' },
  { href: '/darts#results', label: 'Results' },
  { href: '/playoffs/championship', label: 'Championship' },
  { href: '/playoffs/shield', label: 'Shield' },
  { href: '/tournament', label: 'Tournaments' },
];

export default function DartsNav({ players }: { players: Player[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <nav aria-label="Main" className="sticky top-0 z-40 bg-ink/90 backdrop-blur-md border-b border-ink-line">
      <div className="mx-auto max-w-[1280px] h-16 px-4 sm:px-6 flex items-center gap-3">
        <Link href="/darts" aria-label="MP Mess Darts home" className="shrink-0 rounded-lg">
          <Logo />
        </Link>

        <ul className="hidden min-[1100px]:flex flex-1 items-center justify-center gap-1">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex items-center min-h-[44px] px-3 rounded-lg text-sm font-semibold text-muted hover:text-snow hover:bg-ink-raised transition-colors">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto min-[1100px]:ml-0 flex items-center gap-2">
          <ScoreButton players={players} variant="nav" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="darts-menu"
            className="min-[1100px]:hidden inline-flex items-center justify-center w-11 h-11 rounded-[11px] border border-ink-line text-snow hover:bg-ink-raised"
          >
            <Icon name="menu" className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Portal: the nav's backdrop-blur would otherwise trap this fixed overlay inside the bar */}
      {open && createPortal(
        <div className="theme-darts fixed inset-0 z-50 min-[1100px]:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="darts-menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[min(320px,85vw)] bg-ink-panel border-l border-ink-line p-5 flex flex-col gap-2 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                autoFocus
                className="inline-flex items-center justify-center w-11 h-11 rounded-[11px] border border-ink-line text-snow hover:bg-ink-raised"
              >
                <Icon name="close" className="w-6 h-6" />
              </button>
            </div>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center min-h-[48px] px-4 rounded-[11px] text-base font-semibold text-snow hover:bg-ink-raised"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/" onClick={() => setOpen(false)} className="mt-auto flex items-center min-h-[48px] px-4 rounded-[11px] text-sm font-semibold text-muted hover:bg-ink-raised">
              ← MP Mess home
            </Link>
          </div>
        </div>,
        document.body
      )}
    </nav>
  );
}
