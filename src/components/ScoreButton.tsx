'use client';

import React, { useState } from 'react';
import { Player } from '@/types';
import DartScorer from './DartScorer';

interface ScoreButtonProps {
  players: Player[];
  /** "hero" = big call-to-action, "nav" = compact button for the sticky bar. */
  variant?: 'hero' | 'nav';
}

export default function ScoreButton({ players, variant = 'hero' }: ScoreButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === 'nav' ? (
        <button
          onClick={() => setOpen(true)}
          className="shrink-0 min-h-[40px] px-4 rounded-lg bg-oche-600 hover:bg-oche-500 text-white text-sm font-black uppercase tracking-wide transition-colors"
        >
          🎯 Score
        </button>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-[64px] px-10 rounded-2xl bg-gradient-to-b from-oche-500 to-oche-700 hover:from-oche-400 hover:to-oche-600 text-white font-black text-2xl uppercase tracking-wide shadow-xl shadow-oche-900/60 ring-2 ring-oche-400/40 transition-all active:scale-[0.98]"
        >
          <span className="text-3xl group-hover:rotate-12 transition-transform">🎯</span>
          <span className="section-title">Score a Game</span>
        </button>
      )}

      {open && <DartScorer players={players} onClose={() => setOpen(false)} />}
    </>
  );
}
