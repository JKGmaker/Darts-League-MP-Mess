'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Week, Fixture, Player } from '@/types';
import { isFinalsNight } from '@/lib/utils';

interface PublicFixturesProps {
  weeks: Week[];
  fixtures: Fixture[];
  players: Player[];
}



export function MatchCard({ fixture: f, p1, p2, weekName }: { fixture: Fixture; p1?: Player; p2?: Player; weekName?: string }) {
  const p1Won = f.completed && f.player_1_score > f.player_2_score;
  const p2Won = f.completed && f.player_2_score > f.player_1_score;
  const nameCls = (won: boolean) =>
    `text-base font-bold truncate ${!f.completed ? 'text-gray-100' : won ? 'text-white' : 'text-gray-500'}`;

  return (
    <div
      className={`rounded-xl p-4 flex flex-col gap-3 ${
        f.completed
          ? 'bg-charcoal-900 border border-white/10 shadow-md'
          : 'bg-charcoal-950 border border-dashed border-board-600/50'
      }`}
    >
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
        <span className="text-gray-500">
          {weekName}
          {f.best_of ? <span className="text-gray-600"> · Best of {f.best_of}</span> : null}
        </span>
        {f.completed ? (
          <span className="px-2 py-0.5 rounded bg-oche-600 text-white">{f.is_walkover ? 'Walkover' : 'Result'}</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-board-900 text-board-400">
            <span className="w-1.5 h-1.5 rounded-full bg-board-400 animate-pulse" /> Upcoming
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className={`flex-1 min-w-0 ${nameCls(p1Won)}`}>
          {p1Won && <span className="text-board-400 mr-1">✓</span>}
          {p1?.name || 'Unknown Player'}
        </p>
        {f.completed ? (
          <span className="shrink-0 flex items-center gap-1 font-black text-lg tabular-nums">
            <span className={`w-8 h-8 rounded-md flex items-center justify-center ${p1Won ? 'bg-board-600 text-white' : 'bg-charcoal-800 text-gray-400'}`}>{f.player_1_score}</span>
            <span className={`w-8 h-8 rounded-md flex items-center justify-center ${p2Won ? 'bg-board-600 text-white' : 'bg-charcoal-800 text-gray-400'}`}>{f.player_2_score}</span>
          </span>
        ) : (
          <span className="shrink-0 px-2.5 py-1 rounded-md bg-charcoal-900 border border-white/10 text-xs font-black text-oche-400 tracking-widest">VS</span>
        )}
        <p className={`flex-1 min-w-0 text-right ${nameCls(p2Won)}`}>
          {p2?.name || 'Unknown Player'}
          {p2Won && <span className="text-board-400 ml-1">✓</span>}
        </p>
      </div>
    </div>
  );
}

export default function PublicFixtures({ weeks, fixtures, players }: PublicFixturesProps) {
  const sortedWeeks = [...weeks].sort((a, b) => a.sequence_order - b.sequence_order);
  // Open on the first week that still has matches to play, otherwise the last week.
  const current =
    sortedWeeks.find((w) => fixtures.some((f) => f.week_id === w.id && !f.completed)) || sortedWeeks[sortedWeeks.length - 1];
  const [activeWeekId, setActiveWeekId] = useState<string | null>(current?.id ?? null);

  const activeWeek = sortedWeeks.find((w) => w.id === activeWeekId);
  const activeFixtures = fixtures
    .filter((f) => f.week_id === activeWeekId)
    .sort((a, b) => Number(a.completed) - Number(b.completed));
  const playerMap = React.useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  // Bring the current week's tab into view on phones.
  const tabsRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const strip = tabsRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && active) strip.scrollLeft = active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2;
  }, []);

  return (
    <div className="w-full space-y-4">
      {sortedWeeks.length > 0 && (
        <div ref={tabsRef} className="sticky top-[52px] z-20 bg-charcoal-950/90 backdrop-blur-md py-2 -mx-4 px-4 overflow-x-auto no-scrollbar flex gap-2">
          {sortedWeeks.map((w) => {
            const wf = fixtures.filter((f) => f.week_id === w.id);
            const done = wf.length > 0 && wf.every((f) => f.completed);
            const finals = isFinalsNight(w);
            return (
              <button
                key={w.id}
                onClick={() => setActiveWeekId(w.id)}
                aria-pressed={activeWeekId === w.id}
                className={`min-h-[44px] px-4 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
                  activeWeekId === w.id
                    ? finals
                      ? 'bg-gold-500 text-charcoal-950'
                      : 'bg-oche-600 text-white'
                    : 'bg-charcoal-900 text-gray-400 border border-white/10 hover:text-white'
                }`}
              >
                {finals && '🏆 '}
                {w.name}
                {done && <span className="ml-1.5 text-board-400">✓</span>}
              </button>
            );
          })}
        </div>
      )}

      {activeWeek && isFinalsNight(activeWeek) && activeFixtures.length === 0 ? (
        <div className="rounded-2xl border border-gold-500/40 bg-gradient-to-br from-gold-500/10 to-transparent p-5 space-y-4">
          <div>
            <p className="section-title text-gold-400 font-bold text-lg">Finals Night</p>
            <p className="text-sm text-gray-400">The Championship and Shield play-offs are decided on the night.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/playoffs/championship" className="min-h-[52px] flex items-center justify-between px-4 rounded-xl bg-oche-600 hover:bg-oche-500 text-white font-bold">
              🏆 Championship bracket <span>→</span>
            </Link>
            <Link href="/playoffs/shield" className="min-h-[52px] flex items-center justify-between px-4 rounded-xl bg-board-600 hover:bg-board-500 text-white font-bold">
              🛡️ Shield bracket <span>→</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {activeFixtures.length === 0 ? (
            <p className="text-gray-500 py-6 text-center sm:col-span-2">No fixtures scheduled for this week yet.</p>
          ) : (
            activeFixtures.map((f) => (
              <MatchCard
                key={f.id}
                fixture={f}
                p1={playerMap.get(f.player_1_id)}
                p2={playerMap.get(f.player_2_id)}
                weekName={activeWeek?.name}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
