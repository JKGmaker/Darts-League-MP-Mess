import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { calculateStandings, recentForm, isFinalsNight } from '@/lib/utils';
import { Player, Week, Fixture } from '@/types';
import LeagueTable from '@/components/LeagueTable';
import PublicFixtures, { MatchCard } from '@/components/PublicFixtures';
import ScoreButton from '@/components/ScoreButton';
import Dartboard from '@/components/Dartboard';

export const revalidate = 60;

export const metadata = {
  title: 'MP Mess Darts',
  description: 'Official league table, fixtures, and results for MP Mess Darts.',
};

async function getData() {
  const [{ data: players }, { data: weeks }, { data: fixtures }] = await Promise.all([
    supabase.from('players').select('*').order('name'),
    supabase.from('weeks').select('*').order('sequence_order'),
    supabase.from('fixtures').select('*'),
  ]);
  return {
    players: (players as Player[]) || [],
    weeks: (weeks as Week[]) || [],
    fixtures: (fixtures as Fixture[]) || [],
  };
}

function SectionHeading({ title, accent = 'bg-oche-500' }: { title: string; accent?: string }) {
  return (
    <h2 className="section-title text-2xl font-bold text-white flex items-center gap-2 mb-4">
      <span className={`w-1.5 h-6 rounded-sm inline-block ${accent}`} />
      {title}
    </h2>
  );
}

const NAV = [
  { href: '/playoffs/championship', icon: '🏆', title: 'Championship', sub: 'Seeds 1–8', cls: 'from-oche-600 to-oche-900 border-oche-500/40' },
  { href: '/playoffs/shield', icon: '🛡️', title: 'Shield', sub: 'Seeds 9–17', cls: 'from-board-600 to-board-900 border-board-500/40' },
  { href: '#table', icon: '📊', title: 'League Table', sub: 'Standings & form', cls: 'from-charcoal-800 to-charcoal-900 border-white/10' },
  { href: '#fixtures', icon: '📅', title: 'Fixtures', sub: 'Week by week', cls: 'from-charcoal-800 to-charcoal-900 border-white/10' },
  { href: '#results', icon: '✅', title: 'Results', sub: 'Latest scores', cls: 'from-charcoal-800 to-charcoal-900 border-white/10' },
  { href: '#playoffs', icon: '⚔️', title: 'Play-offs', sub: 'Finals Night', cls: 'from-gold-600/40 to-charcoal-900 border-gold-500/40' },
];

export default async function DartsHomePage() {
  const { players, weeks, fixtures } = await getData();
  const standings = calculateStandings(players, fixtures);
  const form = recentForm(weeks, fixtures);
  const playerMap = new Map(players.map((p) => [p.id, p]));

  const sortedWeeks = [...weeks].sort((a, b) => a.sequence_order - b.sequence_order);
  const weekById = new Map(sortedWeeks.map((w) => [w.id, w]));
  const currentWeek = sortedWeeks.find((w) => fixtures.some((f) => f.week_id === w.id && !f.completed));
  const latestResults = fixtures
    .filter((f) => f.completed)
    .sort((a, b) => (weekById.get(b.week_id)?.sequence_order ?? 0) - (weekById.get(a.week_id)?.sequence_order ?? 0))
    .slice(0, 6);
  const leader = standings.find((s) => s.played > 0);

  return (
    <div className="min-h-screen bg-charcoal-950">
      {/* Sticky top bar */}
      <nav className="sticky top-0 z-30 h-[52px] bg-charcoal-950/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center gap-3">
          <Link href="/darts" className="section-title shrink-0 font-bold text-white tracking-wider">
            MP MESS <span className="text-oche-500">DARTS</span>
          </Link>
          <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-1 text-sm font-semibold text-gray-400">
            <a href="#table" className="px-2.5 py-2 hover:text-white whitespace-nowrap">Table</a>
            <a href="#fixtures" className="px-2.5 py-2 hover:text-white whitespace-nowrap">Fixtures</a>
            <a href="#results" className="px-2.5 py-2 hover:text-white whitespace-nowrap">Results</a>
            <a href="#playoffs" className="px-2.5 py-2 hover:text-white whitespace-nowrap">Play-offs</a>
          </div>
          <ScoreButton players={players} variant="nav" />
        </div>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/hero.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/85 to-oche-900/40" />
        <div className="absolute -right-24 sm:-right-10 top-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] opacity-30 sm:opacity-60 rotate-[9deg] drop-shadow-[0_0_60px_rgba(212,32,43,0.35)]">
          <Dartboard className="w-full h-auto" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-board-400">Official League</p>
          <h1 className="section-title mt-2 text-6xl sm:text-8xl font-bold leading-[0.9] text-white drop-shadow-lg">
            MP Mess
            <br />
            <span className="text-oche-500">Darts</span>
          </h1>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
              {currentWeek ? (isFinalsNight(currentWeek) ? '🏆 Finals Night' : `Now playing: ${currentWeek.name}`) : 'Season standings'}
            </span>
            {leader && (
              <span className="px-3 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300">
                👑 Leader: {leader.name} · {leader.points} pts
              </span>
            )}
          </div>
          <div className="mt-8">
            <ScoreButton players={players} />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        {/* Navigation cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {NAV.map((n) => (
            <Link
              key={n.title}
              href={n.href}
              className={`group min-h-[88px] flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br border ${n.cls} hover:brightness-125 transition-all`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{n.icon}</span>
              <span className="min-w-0">
                <span className="section-title block font-bold text-white text-base sm:text-lg leading-tight">{n.title}</span>
                <span className="block text-xs text-gray-300/80 mt-0.5">{n.sub}</span>
              </span>
            </Link>
          ))}
        </section>

        <section id="table" className="scroll-mt-16">
          <LeagueTable standings={standings} form={form} />
        </section>

        <section id="fixtures" className="scroll-mt-16">
          <SectionHeading title="Fixtures" accent="bg-board-500" />
          <PublicFixtures weeks={weeks} fixtures={fixtures} players={players} />
        </section>

        <section id="results" className="scroll-mt-16">
          <SectionHeading title="Latest Results" />
          {latestResults.length === 0 ? (
            <p className="text-gray-500 py-6 text-center">No results in yet — first darts thrown soon.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {latestResults.map((f) => (
                <MatchCard
                  key={f.id}
                  fixture={f}
                  p1={playerMap.get(f.player_1_id)}
                  p2={playerMap.get(f.player_2_id)}
                  weekName={weekById.get(f.week_id)?.name}
                />
              ))}
            </div>
          )}
        </section>

        <section id="playoffs" className="scroll-mt-16">
          <SectionHeading title="Play-offs · Finals Night" accent="bg-gold-500" />
          <p className="text-sm text-gray-400 mb-4">
            Nine weeks of league darts decide the seeds. Week 10 is Finals Night — the top 8 contest the Championship,
            positions 9–17 battle for the Shield.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/playoffs/championship"
              className="group relative overflow-hidden flex items-center justify-between gap-3 min-h-[96px] px-6 rounded-2xl bg-gradient-to-br from-oche-600 to-oche-900 border border-gold-500/40 text-white shadow-lg shadow-oche-900/40"
            >
              <div className="flex items-center gap-3">
                <span className="text-4xl">🏆</span>
                <div>
                  <p className="section-title text-2xl font-bold leading-none">Championship</p>
                  <p className="text-xs font-semibold text-gold-300 mt-1">Quarter-finals · Semis · Final</p>
                </div>
              </div>
              <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              href="/playoffs/shield"
              className="group relative overflow-hidden flex items-center justify-between gap-3 min-h-[96px] px-6 rounded-2xl bg-gradient-to-br from-board-600 to-board-900 border border-board-400/40 text-white shadow-lg shadow-board-900/40"
            >
              <div className="flex items-center gap-3">
                <span className="text-4xl">🛡️</span>
                <div>
                  <p className="section-title text-2xl font-bold leading-none">Shield</p>
                  <p className="text-xs font-semibold text-board-400 mt-1">Positions 9–17</p>
                </div>
              </div>
              <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 mt-12 py-8 text-center text-xs text-gray-500 space-y-3">
        <div className="flex flex-wrap justify-center gap-4 font-semibold">
          <Link href="/" className="hover:text-white">MP Mess Home</Link>
          <Link href="/pool" className="hover:text-white">🎱 MP Mess Pool</Link>
          <Link href="/tournament" className="hover:text-white">🏆 One-Day Tournaments</Link>
        </div>
        <p>MP Mess Darts &copy; {new Date().getFullYear()}. All rights reserved.</p>
      </footer>
    </div>
  );
}
