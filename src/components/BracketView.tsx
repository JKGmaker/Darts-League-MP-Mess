import React from 'react';
import { ResolvedMatch, ResolvedSlot } from '@/lib/playoffs';
import { Bracket } from '@/types';

interface BracketViewProps {
  bracket: Bracket;
  matches: ResolvedMatch[];
  locked: boolean;
}

function SlotRow({ slot, isWinner, isLoser, score, showScore, isFinal }: { slot: ResolvedSlot; isWinner: boolean; isLoser: boolean; score: number; showScore: boolean; isFinal: boolean }) {
  const known = !!slot.player;
  return (
    <div
      className={`flex items-center justify-between gap-2 pl-2 pr-1 min-h-[40px] ${
        isWinner ? 'bg-gold-500/15' : 'bg-charcoal-950'
      } ${isLoser ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {slot.seed && (
          <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded text-[10px] font-black bg-charcoal-800 text-gray-300">
            {slot.seed}
          </span>
        )}
        <span className={`truncate text-sm font-semibold ${isWinner ? 'text-gold-300' : known ? 'text-gray-100' : 'text-gray-500 italic'}`}>
          {slot.label}
        </span>
        {isWinner && (
          <span className="shrink-0 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-board-600 text-white">
            {isFinal ? 'Winner' : 'Through'}
          </span>
        )}
      </div>
      {showScore && (
        <span className={`shrink-0 w-8 h-8 rounded flex items-center justify-center font-black tabular-nums ${isWinner ? 'bg-gold-500 text-charcoal-950' : 'bg-charcoal-800 text-gray-400'}`}>
          {score}
        </span>
      )}
    </div>
  );
}

function MatchCard({ match, isFinal }: { match: ResolvedMatch; isFinal: boolean }) {
  const { slot1, slot2, winner, completed, bestOf, player1Score, player2Score } = match;
  const w1 = !!winner && slot1.player?.id === winner.id;
  const w2 = !!winner && slot2.player?.id === winner.id;

  return (
    <div className={`w-full lg:w-64 rounded-xl overflow-hidden border ${isFinal ? 'border-gold-500/60 shadow-lg shadow-gold-500/10' : completed ? 'border-white/15' : 'border-white/10'}`}>
      <div className={`flex items-center justify-between px-2.5 py-1.5 ${isFinal ? 'bg-gold-500/20' : 'bg-charcoal-900'}`}>
        <span className={`text-[10px] font-black uppercase tracking-widest ${isFinal ? 'text-gold-300' : 'text-gray-400'}`}>{match.def.label}</span>
        <span className="text-[10px] font-semibold text-gray-500">
          Bo{bestOf} · {completed ? <span className="text-gray-300">Final score</span> : <span className="text-board-400">Upcoming</span>}
        </span>
      </div>
      <div className="divide-y divide-white/5">
        <SlotRow slot={slot1} isWinner={w1} isLoser={!!winner && !w1} score={player1Score} showScore={completed} isFinal={isFinal} />
        <SlotRow slot={slot2} isWinner={w2} isLoser={!!winner && !w2} score={player2Score} showScore={completed} isFinal={isFinal} />
      </div>
    </div>
  );
}

export default function BracketView({ matches, locked }: BracketViewProps) {
  const visibleMatches = matches.filter((m) => !m.excluded);
  const rounds = Array.from(new Set(visibleMatches.map((m) => m.def.round))).sort((a, b) => a - b);
  const lastRound = rounds[rounds.length - 1];

  return (
    <div className="space-y-4">
      {!locked && (
        <div className="rounded-xl border border-gold-600/40 bg-gold-500/5 px-4 py-3 text-sm text-gold-300">
          <span className="font-bold">Provisional.</span> Seeds update live with the league table and are locked in
          once Week 9 is complete, ready for Finals Night.
        </div>
      )}

      {/* Stacked rounds on phones, a left-to-right bracket on large screens */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {rounds.map((r) => {
          const roundMatches = visibleMatches.filter((m) => m.def.round === r);
          const roundLabel = roundMatches[0]?.def.roundLabel || `Round ${r}`;
          const isFinal = r === lastRound;
          return (
            <div key={r} className="flex flex-col gap-3 lg:min-w-[16rem]">
              <div className={`section-title text-sm font-bold px-1 pb-1 border-b ${isFinal ? 'text-gold-400 border-gold-500/40' : 'text-oche-400 border-white/10'}`}>
                {roundLabel}
              </div>
              <div className="grid sm:grid-cols-2 lg:flex lg:flex-col gap-3 lg:justify-around lg:flex-1">
                {roundMatches.map((m) => (
                  <MatchCard key={m.def.code} match={m} isFinal={isFinal} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
