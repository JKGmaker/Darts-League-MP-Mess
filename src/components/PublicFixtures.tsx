'use client';

import React, { useState } from 'react';
import { Week, Fixture, Player } from '@/types';

interface PublicFixturesProps {
  weeks: Week[];
  fixtures: Fixture[];
  players: Player[];
}

export default function PublicFixtures({ weeks, fixtures, players }: PublicFixturesProps) {
  const sortedWeeks = [...weeks].sort((a, b) => a.sequence_order - b.sequence_order);
  const [activeWeekId, setActiveWeekId] = useState<string | null>(
    sortedWeeks.length > 0 ? sortedWeeks[0].id : null
  );

  React.useEffect(() => {
    if (sortedWeeks.length > 0 && !activeWeekId) {
      setActiveWeekId(sortedWeeks[0].id);
    }
  }, [weeks, sortedWeeks, activeWeekId]);

  const activeFixtures = fixtures.filter((f) => f.week_id === activeWeekId);
  const playerMap = React.useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  return (
    <div className="w-full space-y-4">
      <div className="p-4 bg-gradient-to-r from-[#13251b] to-[#101713] border border-emerald-900/60 rounded-2xl">
        <h2 className="text-xl font-bold text-white flex items-center gap-3">
          <span className="w-1.5 h-6 bg-emerald-400 rounded-full inline-block"></span>
          Match Fixtures &amp; Results
        </h2>
      </div>

      {sortedWeeks.length > 0 && (
        <div className="sticky top-0 z-20 bg-[#090d0b]/95 backdrop-blur-md py-3 border-b border-emerald-900/30 overflow-x-auto no-scrollbar flex gap-2">
          {sortedWeeks.map((w) => (
            <button
              key={w.id}
              onClick={() => setActiveWeekId(w.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-200 focus:outline-none ${
                activeWeekId === w.id
                  ? 'bg-emerald-500 text-[#07100b] shadow-lg shadow-emerald-950/40 border border-emerald-300'
                  : 'bg-[#111a15] text-slate-400 border border-emerald-950 hover:text-white hover:border-emerald-700'
              }`}
            >
              {w.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {activeFixtures.length === 0 ? (
          <p className="text-gray-500 py-6 text-center sm:col-span-2">
            No fixtures scheduled for this selection period.
          </p>
        ) : (
          activeFixtures.map((f) => {
            const p1 = playerMap.get(f.player_1_id);
            const p2 = playerMap.get(f.player_2_id);
            return (
              <div
                key={f.id}
                className="bg-gradient-to-br from-[#141e18] to-[#0d1410] border border-emerald-950/70 rounded-2xl p-5 flex flex-col gap-3 shadow-lg shadow-black/20 hover:border-emerald-800/80 transition-colors"
              >
                {/* Score row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-base font-bold truncate ${
                        f.completed && f.player_1_score > f.player_2_score
                          ? 'text-amber-400'
                          : 'text-gray-200'
                      }`}
                    >
                      {p1?.name || 'Unknown Player'}
                    </p>
                  </div>

                  <div className="flex items-center justify-center bg-[#080d0a] rounded-xl px-3 py-2 border border-emerald-900/50 min-w-[76px]">
                    {f.completed ? (
                      <span className="font-mono text-base font-black tracking-widest text-white">
                        {f.player_1_score}-{f.player_2_score}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-400 tracking-wider uppercase">VS</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 text-right">
                    <p
                      className={`text-base font-bold truncate ${
                        f.completed && f.player_2_score > f.player_1_score
                          ? 'text-amber-400'
                          : 'text-gray-200'
                      }`}
                    >
                      {p2?.name || 'Unknown Player'}
                    </p>
                  </div>
                </div>

                {/* Status row */}
                <div className="pt-1 border-t border-emerald-950/40">
                  {f.completed ? (
                    <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 py-1">
                      <span>✓</span>
                      <span>Match complete</span>
                      {f.best_of ? <span className="text-gray-600">· Best of {f.best_of}</span> : null}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-500 py-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                      <span>Scheduled</span>
                      {f.best_of ? <span className="text-gray-600">· Best of {f.best_of}</span> : null}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
