'use client';

import React from 'react';
import { StandingsRow } from '@/types';

interface LeagueTableProps {
  standings: StandingsRow[];
  form?: Record<string, ('W' | 'L')[]>;
}

// Play-off qualification zones (see lib/playoffs.ts): seeds 1–8 Championship, 9–17 Shield.
const CHAMPIONSHIP_CUTOFF = 8;
const SHIELD_CUTOFF = 17;

const MEDAL = [
  { row: 'bg-gold-500/10 shadow-[inset_4px_0_0_#d4a017]', badge: 'bg-gold-500 text-charcoal-950 shadow-md shadow-gold-500/30' },
  { row: 'bg-slate-300/[0.06] shadow-[inset_4px_0_0_#cbd5e1]', badge: 'bg-slate-300 text-charcoal-950' },
  { row: 'bg-orange-700/10 shadow-[inset_4px_0_0_#b45309]', badge: 'bg-orange-700 text-white' },
];

function ZoneRow({ label, range, tone }: { label: string; range: string; tone: 'gold' | 'green' }) {
  return (
    <tr>
      <td colSpan={9} className={`px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest ${tone === 'gold' ? 'bg-oche-900/60 text-gold-400' : 'bg-board-900/70 text-board-400'}`}>
        {tone === 'gold' ? '🏆' : '🛡️'} {label} <span className="text-gray-400 font-semibold normal-case tracking-normal">· {range}</span>
      </td>
    </tr>
  );
}

export default function LeagueTable({ standings, form = {} }: LeagueTableProps) {
  const showZones = standings.length > CHAMPIONSHIP_CUTOFF;

  return (
    <div className="w-full bg-charcoal-900 rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
      <div className="px-4 py-4 sm:px-5 bg-gradient-to-r from-oche-900 via-charcoal-900 to-board-900 border-b border-white/10 flex items-center justify-between gap-3">
        <h2 className="section-title text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-oche-500 rounded-sm inline-block" />
          League Table
        </h2>
        <span className="text-[11px] font-semibold text-gray-400">Win = 2 pts</span>
      </div>
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-charcoal-950 text-gray-400 text-[11px] uppercase tracking-wider border-b border-white/10">
            <th className="py-2.5 pl-3 pr-1 text-center w-10">#</th>
            <th className="py-2.5 px-2">Player</th>
            <th className="py-2.5 px-1.5 text-center">P</th>
            <th className="py-2.5 px-1.5 text-center">W</th>
            <th className="py-2.5 px-1.5 text-center">L</th>
            <th className="py-2.5 px-1.5 text-center hidden sm:table-cell">LF</th>
            <th className="py-2.5 px-1.5 text-center hidden sm:table-cell">LA</th>
            <th className="py-2.5 px-1.5 text-center">+/-</th>
            <th className="py-2.5 pl-1.5 pr-3 text-center text-gold-400">Pts</th>
          </tr>
        </thead>
        <tbody className="text-gray-200">
          {standings.length === 0 ? (
            <tr>
              <td colSpan={9} className="py-8 text-center text-gray-500">
                No active league entries or players found.
              </td>
            </tr>
          ) : (
            standings.map((row, index) => {
              const medal = MEDAL[index];
              const recent = form[row.playerId] || [];
              return (
                <React.Fragment key={row.playerId}>
                  {showZones && index === 0 && <ZoneRow label="Championship" range="Top 8 qualify" tone="gold" />}
                  {showZones && index === CHAMPIONSHIP_CUTOFF && <ZoneRow label="Shield" range={`Positions 9–${SHIELD_CUTOFF}`} tone="green" />}
                  <tr className={`border-b border-white/5 hover:bg-white/[0.03] transition-colors ${medal?.row || ''} ${index >= SHIELD_CUTOFF ? 'opacity-60' : ''}`}>
                    <td className="py-3 pl-3 pr-1 text-center">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${medal?.badge || 'text-gray-400'}`}>
                        {row.position}
                      </span>
                    </td>
                    <td className="py-3 px-2 min-w-0">
                      <p className={`font-semibold leading-tight break-words ${index < 3 ? 'text-white' : 'text-gray-200'}`}>{row.name}</p>
                      {recent.length > 0 && (
                        <div className="flex gap-1 mt-1" aria-label={`Recent form: ${recent.join(' ')}`}>
                          {recent.map((r, i) => (
                            <span
                              key={i}
                              title={r === 'W' ? 'Win' : 'Loss'}
                              className={`w-4 h-4 rounded-sm text-[9px] font-black flex items-center justify-center ${r === 'W' ? 'bg-board-500 text-white' : 'bg-oche-500 text-white'}`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-1.5 text-center tabular-nums">{row.played}</td>
                    <td className="py-3 px-1.5 text-center tabular-nums text-board-400 font-semibold">{row.won}</td>
                    <td className="py-3 px-1.5 text-center tabular-nums text-oche-400">{row.lost}</td>
                    <td className="py-3 px-1.5 text-center tabular-nums text-gray-400 hidden sm:table-cell">{row.legsWon}</td>
                    <td className="py-3 px-1.5 text-center tabular-nums text-gray-400 hidden sm:table-cell">{row.legsLost}</td>
                    <td className={`py-3 px-1.5 text-center tabular-nums font-semibold ${row.legDifference > 0 ? 'text-board-400' : row.legDifference < 0 ? 'text-oche-400' : 'text-gray-400'}`}>
                      {row.legDifference > 0 ? `+${row.legDifference}` : row.legDifference}
                    </td>
                    <td className="py-3 pl-1.5 pr-3 text-center tabular-nums font-black text-lg text-gold-400">{row.points}</td>
                  </tr>
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
