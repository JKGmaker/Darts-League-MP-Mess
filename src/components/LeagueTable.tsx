import React from 'react';
import { StandingsRow } from '@/types';

interface LeagueTableProps {
  standings: StandingsRow[];
  form?: Record<string, ('W' | 'L')[]>;
}

// Play-off qualification zones (see lib/playoffs.ts): seeds 1–8 Championship, 9–17 Shield.
const CHAMPIONSHIP_CUTOFF = 8;
const SHIELD_CUTOFF = 17;

const PODIUM = [
  'bg-orange-400 text-[#15191F]',
  'bg-[#C9D1DB] text-[#15191F]',
  'bg-[#C7834A] text-[#15191F]',
];

export function FormPill({ result }: { result: 'W' | 'L' }) {
  return (
    <span
      title={result === 'W' ? 'Win' : 'Loss'}
      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-extrabold ${
        result === 'W' ? 'bg-pitch-400/20 text-pitch-400 ring-1 ring-pitch-400/50' : 'bg-loss/15 text-loss ring-1 ring-loss/50'
      }`}
    >
      {result}
    </span>
  );
}

function ZoneRow({ zone, shieldEnd }: { zone: 'championship' | 'shield'; shieldEnd: number }) {
  const c = zone === 'championship';
  return (
    <tr>
      <td colSpan={9} className="px-4 py-2 bg-ink text-xs font-bold uppercase tracking-[0.06em] text-muted">
        <span className={`inline-block w-2.5 h-2.5 rounded-sm mr-2 align-middle ${c ? 'bg-orange-400' : 'bg-pitch-600'}`} aria-hidden="true" />
        {c ? 'Championship places · 1–8' : `Shield places · 9–${shieldEnd}`}
      </td>
    </tr>
  );
}

const TH = 'py-3 px-2 text-center text-xs font-semibold uppercase tracking-[0.06em] text-muted';
const TD = 'py-3 px-2 text-center tabular-nums';

export default function LeagueTable({ standings, form = {} }: LeagueTableProps) {
  const showZones = standings.length > CHAMPIONSHIP_CUTOFF;
  // Label the Shield range by who is actually in the table (e.g. 9–15 with 15 players).
  const shieldEnd = Math.min(SHIELD_CUTOFF, standings.length);

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-panel overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 px-5 py-5 sm:px-6 border-b border-ink-line">
        <div>
          <h2 className="text-2xl text-snow">League Table</h2>
          <p className="text-sm text-muted mt-1">Win = 2 pts · ranked by points, then leg difference, then head-to-head</p>
        </div>
        {showZones && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted" aria-label="Legend">
            <li className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-orange-400" aria-hidden="true" /> Championship (1–8)</li>
            <li className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-pitch-600" aria-hidden="true" /> Shield (9–{shieldEnd})</li>
          </ul>
        )}
      </div>

      <p className="sm:hidden px-5 pt-3 text-xs text-muted" aria-hidden="true">Swipe the table sideways for all columns →</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <caption className="sr-only">League standings</caption>
          <thead>
            <tr className="bg-ink-raised">
              <th scope="col" className={`${TH} sticky left-0 z-10 bg-ink-raised w-14`}>Pos</th>
              <th scope="col" className={`${TH} sticky left-14 z-10 bg-ink-raised text-left`}>Player</th>
              <th scope="col" className={TH}><abbr title="Played" className="no-underline">P</abbr></th>
              <th scope="col" className={TH}><abbr title="Won" className="no-underline">W</abbr></th>
              <th scope="col" className={TH}><abbr title="Lost" className="no-underline">L</abbr></th>
              <th scope="col" className={TH}><abbr title="Legs for" className="no-underline">LF</abbr></th>
              <th scope="col" className={TH}><abbr title="Legs against" className="no-underline">LA</abbr></th>
              <th scope="col" className={TH}><abbr title="Leg difference" className="no-underline">+/-</abbr></th>
              <th scope="col" className={`${TH} pr-5 text-orange-400 sticky right-0 z-10 bg-ink-raised`}><abbr title="Points" className="no-underline">Pts</abbr></th>
            </tr>
          </thead>
          <tbody>
            {standings.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-muted">No players in the league yet.</td>
              </tr>
            ) : (
              standings.map((row, index) => {
                const recent = form[row.playerId] || [];
                const zone = index < CHAMPIONSHIP_CUTOFF ? 'championship' : index < SHIELD_CUTOFF ? 'shield' : null;
                const first = index === 0;
                const cellBg = first ? 'bg-[#2A2A24]' : 'bg-ink-panel group-hover:bg-ink-raised';
                return (
                  <React.Fragment key={row.playerId}>
                    {showZones && index === 0 && <ZoneRow zone="championship" shieldEnd={shieldEnd} />}
                    {showZones && index === CHAMPIONSHIP_CUTOFF && <ZoneRow zone="shield" shieldEnd={shieldEnd} />}
                    <tr className={`group border-t border-ink-line transition-colors ${first ? 'bg-[#2A2A24]' : 'hover:bg-ink-raised'}`}>
                      <td className={`${TD} sticky left-0 z-10 w-14 ${cellBg} relative`}>
                        {showZones && zone && (
                          <span
                            className={`absolute left-0 top-2 bottom-2 rounded-r ${first ? 'w-1.5' : 'w-1'} ${zone === 'championship' ? 'bg-orange-400' : 'bg-pitch-600'}`}
                            aria-hidden="true"
                          />
                        )}
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-extrabold ${PODIUM[index] || 'text-muted'}`}>
                          {row.position}
                        </span>
                        {zone && <span className="sr-only">{zone === 'championship' ? ', Championship place' : ', Shield place'}</span>}
                      </td>
                      <th scope="row" className={`py-3 px-2 text-left font-semibold sticky left-14 z-10 ${cellBg}`}>
                        <span className={`block leading-tight ${index < 3 ? 'text-snow' : 'text-snow/90'}`}>{row.name}</span>
                        {recent.length > 0 && (
                          <span className="flex gap-1 mt-1.5" aria-label={`Last ${recent.length}: ${recent.map((r) => (r === 'W' ? 'win' : 'loss')).join(', ')}`}>
                            {recent.map((r, i) => <FormPill key={i} result={r} />)}
                          </span>
                        )}
                      </th>
                      <td className={`${TD} text-snow/90`}>{row.played}</td>
                      <td className={`${TD} text-pitch-400 font-semibold`}>{row.won}</td>
                      <td className={`${TD} text-loss`}>{row.lost}</td>
                      <td className={`${TD} text-muted`}>{row.legsWon}</td>
                      <td className={`${TD} text-muted`}>{row.legsLost}</td>
                      <td className={`${TD} font-semibold ${row.legDifference > 0 ? 'text-pitch-400' : row.legDifference < 0 ? 'text-loss' : 'text-muted'}`}>
                        {row.legDifference > 0 ? `+${row.legDifference}` : row.legDifference}
                      </td>
                      <td className={`${TD} pr-5 text-lg font-extrabold text-orange-400 sticky right-0 z-10 ${cellBg}`}>{row.points}</td>
                    </tr>
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
