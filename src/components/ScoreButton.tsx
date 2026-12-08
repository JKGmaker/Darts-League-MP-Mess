'use client';

import React, { useState } from 'react';
import { Player } from '@/types';
import DartScorer from './DartScorer';

interface ScoreButtonProps {
  players: Player[];
}

export default function ScoreButton({ players }: ScoreButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex justify-start">
        <button
          onClick={() => setOpen(true)}
          className="group relative flex items-center gap-3 px-7 py-3.5 bg-emerald-400 hover:bg-emerald-300 text-[#07100b] font-black text-lg rounded-xl transition-all duration-200 shadow-lg shadow-emerald-950/40 hover:shadow-emerald-800/50 hover:-translate-y-0.5 active:translate-y-0"
        >
          <span className="text-2xl group-hover:animate-bounce">🎯</span>
          <span className="tracking-wide">Score a Game</span>
        </button>
      </div>

      {open && (
        <DartScorer
          players={players}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
