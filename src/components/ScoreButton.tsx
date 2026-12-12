'use client';

import React, { useState } from 'react';
import { Player } from '@/types';
import DartScorer from './DartScorer';
import Icon from './Icons';

interface ScoreButtonProps {
  players: Player[];
  /** hero = main call-to-action, nav = compact top-bar button, tile = quick-action card. */
  variant?: 'hero' | 'nav' | 'tile';
}

const STYLES = {
  hero: 'w-full sm:w-auto min-h-[56px] px-8 gap-3 rounded-[11px] bg-orange-400 hover:bg-orange-500 text-[#15191F] text-lg font-extrabold shadow-lg shadow-black/30',
  nav: 'min-h-[44px] px-4 gap-2 rounded-[11px] bg-orange-400 hover:bg-orange-500 text-[#15191F] text-sm font-extrabold',
  tile: 'w-full min-h-[96px] flex-col gap-2 rounded-2xl bg-orange-400 hover:bg-orange-500 text-[#15191F] font-extrabold p-5',
};

export default function ScoreButton({ players, variant = 'hero' }: ScoreButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className={`inline-flex items-center justify-center transition-colors ${STYLES[variant]}`}>
        <Icon name="score" className={variant === 'tile' ? 'w-7 h-7' : 'w-5 h-5'} />
        {variant === 'nav' ? (
          <>
            <span className="sm:hidden">Score</span>
            <span className="hidden sm:inline">Score a Game</span>
          </>
        ) : (
          <span>Score a Game</span>
        )}
      </button>

      {open && <DartScorer players={players} onClose={() => setOpen(false)} />}
    </>
  );
}
