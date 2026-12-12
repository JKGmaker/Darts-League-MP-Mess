'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Week, Fixture, Player } from '@/types';
import { isFinalsNight } from '@/lib/utils';
import Icon from './Icons';

interface PublicFixturesProps {
  weeks: Week[];
  fixtures: Fixture[];
  players: Player[];
}

/** Status chip (spec §4): text label + colour, never colour alone. */
export function StatusChip({ kind }: { kind: 'win' | 'loss' | 'upcoming' | 'result' | 'walkover' }) {
  const styles = {
    win: 'bg-pitch-400/15 text-pitch-400 ring-pitch-400/40',
    loss: 'bg-loss/15 text-loss ring-loss/40',
    upcoming: 'bg-orange-400/10 text-orange-400 ring-orange-400/40',
    result: 'bg-ink-raised text-muted ring-ink-line',
    walkover: 'bg-ink-raised text-muted ring-ink-line',
  };
  const label = { win: 'Win', loss: 'Loss', upcoming: 'Upcoming', result: 'Full time', walkover: 'Walkover' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-[0.06em] ring-1 ${styles[kind]}`}>
      {label[kind]}
    </span>
  );
}

/** One fixture or result, stacked scoreboard-style so long names fit on phones. */
export function MatchRow({ fixture: f, p1, p2, weekName }: { fixture: Fixture; p1?: Player; p2?: Player; weekName?: string }) {
  const p1Won = f.completed && f.player_1_score > f.player_2_score;
  const p2Won = f.completed && f.player_2_score > f.player_1_score;
  const line = (name: string | undefined, score: number, won: boolean) => (
    <div className="flex items-center justify-between gap-3 min-h-[32px]">
      <span className={`truncate font-semibold ${!f.completed || won ? 'text-snow' : 'text-muted'}`}>{name || 'Unknown player'}</span>
      <span className="flex items-center gap-2 shrink-0">
        {won && <StatusChip kind="win" />}
        {f.completed && (
          <span className={`w-8 text-right text-lg font-extrabold tabular-nums ${won ? 'text-snow' : 'text-muted'}`}>{score}</span>
        )}
      </span>
    </div>
  );

  return (
    <div className={`rounded-2xl border bg-ink-panel px-5 py-4 ${f.completed ? 'border-ink-line' : 'border-dashed border-orange-400/30'}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-muted">
          {weekName}
          {f.best_of ? ` · Best of ${f.best_of}` : ''}
        </span>
        <StatusChip kind={!f.completed ? 'upcoming' : f.is_walkover ? 'walkover' : 'result'} />
      </div>
      {line(p1?.name, f.player_1_score, p1Won)}
      {!f.completed && <div className="text-xs font-bold text-muted my-0.5">v</div>}
      {line(p2?.name, f.player_2_score, p2Won)}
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
  // Byes: league players (anyone with a fixture this season) who have no match in the selected week.
  const inLeague = new Set(fixtures.flatMap((f) => [f.player_1_id, f.player_2_id]));
  const playingThisWeek = new Set(activeFixtures.flatMap((f) => [f.player_1_id, f.player_2_id]));
  const byes = players.filter((p) => inLeague.has(p.id) && !playingThisWeek.has(p.id));

  // Bring the current week's tab into view on phones.
  const tabsRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    // After layout settles (fonts/grid), centre the active week in the strip.
    const id = requestAnimationFrame(() => {
      const strip = tabsRef.current;
      const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (strip && active) strip.scrollLeft = active.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2;
    });
    return () => cancelAnimationFrame(id);
  }, []);

  if (sortedWeeks.length === 0) {
    return <p className="rounded-2xl border border-ink-line bg-ink-panel px-5 py-10 text-center text-muted">No fixtures have been drawn yet.</p>;
  }

  return (
    <div className="space-y-4">
      <div ref={tabsRef} role="group" aria-label="Choose week" className="overflow-x-auto no-scrollbar flex gap-2 pb-1">
        {sortedWeeks.map((w) => {
          const wf = fixtures.filter((f) => f.week_id === w.id);
          const done = wf.length > 0 && wf.every((f) => f.completed);
          const active = activeWeekId === w.id;
          return (
            <button
              key={w.id}
              onClick={() => setActiveWeekId(w.id)}
              aria-pressed={active}
              className={`min-h-[44px] px-4 rounded-[11px] text-sm font-semibold whitespace-nowrap border transition-colors ${
                active ? 'bg-orange-400 border-orange-400 text-[#15191F]' : 'bg-ink-panel border-ink-line text-muted hover:text-snow hover:bg-ink-raised'
              }`}
            >
              {w.name}
              {done && <span className="ml-1.5" aria-label="complete">✓</span>}
            </button>
          );
        })}
      </div>

      {activeWeek && isFinalsNight(activeWeek) && activeFixtures.length === 0 ? (
        <div className="rounded-2xl border border-orange-400/40 bg-ink-panel p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg text-orange-400">Finals Night</h3>
            <p className="text-sm text-muted mt-1">The Championship and Shield play-offs are decided on the night.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/playoffs/championship" className="min-h-[52px] flex items-center gap-3 px-4 rounded-[11px] bg-orange-400 hover:bg-orange-500 text-[#15191F] font-bold">
              <Icon name="championship" /> Championship bracket <span className="ml-auto" aria-hidden="true">→</span>
            </Link>
            <Link href="/playoffs/shield" className="min-h-[52px] flex items-center gap-3 px-4 rounded-[11px] border border-ink-line bg-ink-raised hover:bg-ink-line text-snow font-bold">
              <Icon name="shield" /> Shield bracket <span className="ml-auto" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      ) : activeFixtures.length === 0 ? (
        <p className="rounded-2xl border border-ink-line bg-ink-panel px-5 py-10 text-center text-muted">No fixtures scheduled for this week yet.</p>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {activeFixtures.map((f) => (
              <MatchRow key={f.id} fixture={f} p1={playerMap.get(f.player_1_id)} p2={playerMap.get(f.player_2_id)} weekName={activeWeek?.name} />
            ))}
          </div>
          {byes.length > 0 && (
            <p className="rounded-2xl border border-ink-line bg-ink-panel px-5 py-3 text-sm text-muted">
              <span className="font-bold uppercase tracking-[0.06em] text-xs text-orange-400 mr-2">Bye this week</span>
              {byes.map((p) => p.name).join(', ')}
            </p>
          )}
        </>
      )}
    </div>
  );
}
