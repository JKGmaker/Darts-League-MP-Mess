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
      className={`flex items-center justify-between gap-2 pl-3 pr-1.5 min-h-[46px] ${
        isWinner ? 'bg-orange-400/10' : 'bg-ink'
      } ${isLoser ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {slot.seed && (
          <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-bold bg-ink-raised text-muted">
            {slot.seed}
          </span>
        )}
        <span className={`truncate text-sm font-semibold ${isWinner ? 'text-orange-400' : known ? 'text-snow' : 'text-muted italic'}`}>
          {slot.label}
        </span>
        {isWinner && (
          <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded bg-pitch-600 text-snow">
            {isFinal ? 'Winner' : 'Through'}
          </span>
        )}
      </div>
      {showScore && (
        <span className={`shrink-0 w-8 h-8 rounded flex items-center justify-center font-extrabold tabular-nums ${isWinner ? 'bg-orange-400 text-[#15191F]' : 'bg-ink-raised text-muted'}`}>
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
    <div className={`w-full lg:w-64 rounded-2xl overflow-hidden border ${isFinal ? 'border-orange-400/60 shadow-lg shadow-black/30' : completed ? 'border-ink-line' : 'border-ink-line'}`}>
      <div className={`flex items-center justify-between px-3 py-2 ${isFinal ? 'bg-orange-400/15' : 'bg-ink-panel'}`}>
        <span className={`text-[11px] font-bold uppercase tracking-[0.06em] ${isFinal ? 'text-orange-400' : 'text-muted'}`}>{match.def.label}</span>
        <span className="text-[11px] font-semibold text-muted">
          Bo{bestOf} · {completed ? <span className="text-muted">Final score</span> : <span className="text-orange-400">Upcoming</span>}
        </span>
      </div>
      <div className="divide-y divide-ink-line">
        <SlotRow slot={slot1} isWinner={w1} isLoser={!!winner && !w1} score={player1Score} showScore={completed} isFinal={isFinal} />
        <SlotRow slot={slot2} isWinner={w2} isLoser={!!winner && !w2} score={player2Score} showScore={completed} isFinal={isFinal} />
      </div>
    </div>
  );
}

export default function BracketView({ matches, locked }: BracketViewProps) {
  // Walkovers (one side is a bye) are hidden; the player who faced the bye shows up in the next round.
  const visibleMatches = matches.filter((m) => !m.excluded && !m.slot1.isBye && !m.slot2.isBye);
  const rounds = Array.from(new Set(visibleMatches.map((m) => m.def.round))).sort((a, b) => a - b);
  const lastRound = rounds[rounds.length - 1];

  return (
    <div className="space-y-4">
      {!locked && (
        <div className="rounded-2xl border border-orange-400/40 bg-orange-400/5 px-4 py-3 text-sm text-orange-400">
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
              <div className={`text-sm font-bold uppercase tracking-[0.06em] px-1 pb-1.5 border-b ${isFinal ? 'text-orange-400 border-orange-400/40' : 'text-muted border-ink-line'}`}>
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
