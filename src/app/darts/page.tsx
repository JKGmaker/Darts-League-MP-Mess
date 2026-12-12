import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { calculateStandings, recentForm, isFinalsNight, leagueHighlights } from '@/lib/utils';
import { Player, Week, Fixture } from '@/types';
import LeagueTable, { FormPill } from '@/components/LeagueTable';
import PublicFixtures, { MatchRow } from '@/components/PublicFixtures';
import ScoreButton from '@/components/ScoreButton';
import DartsNav from '@/components/DartsNav';
import DartsFooter from '@/components/DartsFooter';
import Icon from '@/components/Icons';

// Always read live data so admin changes show immediately (Netlify's cached refresh was unreliable).
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'MP Mess Darts',
  description: 'Official league table, fixtures, and results for MP Mess Darts.',
};

async function getData() {
  const [p, w, f] = await Promise.all([
    supabase.from('players').select('*').order('name'),
    supabase.from('weeks').select('*').order('sequence_order'),
    supabase.from('fixtures').select('*'),
  ]);
  return {
    players: (p.data as Player[]) || [],
    weeks: (w.data as Week[]) || [],
    fixtures: (f.data as Fixture[]) || [],
    failed: !!(p.error || w.error || f.error),
  };
}

const fade = (dir: string) => `linear-gradient(to ${dir}, transparent, #000 7%, #000 93%, transparent)`;
const bannerMask = {
  WebkitMaskImage: `${fade('right')}, ${fade('bottom')}`,
  maskImage: `${fade('right')}, ${fade('bottom')}`,
  WebkitMaskComposite: 'source-in',
  maskComposite: 'intersect',
} as React.CSSProperties;

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink-line bg-ink-panel p-5 sm:p-6 ${className}`}>{children}</div>;
}

function StatCard({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">{label}</p>
      <p className="mt-2 text-xl font-extrabold text-snow leading-tight break-words">{value}</p>
      {detail && <p className="mt-1 text-sm font-medium text-orange-400">{detail}</p>}
    </Card>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: 'fixtures' | 'championship' | 'shield' | 'tournament'; label: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center justify-center gap-2 min-h-[96px] p-5 rounded-2xl border border-ink-line bg-ink-panel text-snow font-bold text-center hover:bg-ink-raised hover:border-orange-400/50 transition-colors"
    >
      <Icon name={icon} className="w-7 h-7 text-orange-400" />
      {label}
    </Link>
  );
}

function SectionHeading({ id, title, sub }: { id?: string; title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 id={id} className="text-2xl text-snow scroll-mt-20">{title}</h2>
      {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
    </div>
  );
}

export default async function DartsHomePage() {
  const { players, weeks, fixtures, failed } = await getData();
  const standings = calculateStandings(players, fixtures);
  const form = recentForm(weeks, fixtures);
  const fullForm = recentForm(weeks, fixtures, Infinity);
  const h = leagueHighlights(standings, fullForm);
  const playerMap = new Map(players.map((p) => [p.id, p]));

  const sortedWeeks = [...weeks].sort((a, b) => a.sequence_order - b.sequence_order);
  const weekById = new Map(sortedWeeks.map((w) => [w.id, w]));
  const currentWeek = sortedWeeks.find((w) => fixtures.some((f) => f.week_id === w.id && !f.completed));
  const nextFixture = currentWeek && fixtures.find((f) => f.week_id === currentWeek.id && !f.completed);
  const completed = fixtures.filter((f) => f.completed);
  const latestResults = [...completed]
    .sort((a, b) => (weekById.get(b.week_id)?.sequence_order ?? 0) - (weekById.get(a.week_id)?.sequence_order ?? 0))
    .slice(0, 6);
  const name = (id: string) => playerMap.get(id)?.name || 'Unknown player';

  return (
    <div className="theme-darts bg-ink min-h-screen">
      <DartsNav players={players} />

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-ink-line">
        <div className="absolute inset-0 bg-cover bg-center opacity-[0.12]" style={{ backgroundImage: "url('/hero.jpg')" }} aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-14 lg:py-16 flex flex-col lg:flex-row-reverse lg:items-center lg:justify-between gap-6 lg:gap-10">
          {/* Wide crest banner; the edges fade out so its rough border blends into the page. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mp-mess-darts-banner.webp"
            alt="MP Mess Darts crest: a warrior and two wolfhounds in front of a dartboard"
            width={1672}
            height={941}
            fetchPriority="high"
            className="w-full max-w-[640px] lg:w-[600px] h-auto shrink-0 self-center"
            style={bannerMask}
          />
          <div className="text-center lg:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
            {currentWeek ? (isFinalsNight(currentWeek) ? 'Finals Night' : `Now playing · ${currentWeek.name}`) : 'Official league'}
          </p>
          {/* Same lockup as the nav Logo, scaled up: MP MESS over a letter-spaced DARTS. */}
          <h1 className="mt-3 text-5xl sm:text-7xl font-extrabold tracking-tight text-snow leading-none">
            <span className="block"><span className="text-pitch-400">MP</span> MESS</span>
            <span className="block mt-2 text-[0.667em] font-bold tracking-[0.3em] mr-[-0.3em] text-orange-400">DARTS</span>
          </h1>
          <p className="hidden sm:block mt-4 max-w-md mx-auto lg:mx-0 text-lg text-muted">
            Standings, fixtures and results. Nine weeks of league darts, then Finals Night.
          </p>
          <div className="mt-7">
            <ScoreButton players={players} />
          </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-10 sm:space-y-12">
        {failed && (
          <div role="alert" className="rounded-2xl border border-loss/50 bg-loss/10 px-5 py-4 text-sm text-snow">
            <strong className="text-loss">Couldn’t load the latest league data.</strong> Some information may be missing — please refresh in a moment.
          </div>
        )}

        {/* League snapshot */}
        <section aria-label="League snapshot" className="grid grid-cols-1 sm:grid-cols-2 min-[1100px]:grid-cols-4 gap-4">
          <StatCard label="Current leader" value={h.leader?.name ?? '—'} detail={h.leader ? `${h.leader.points} pts` : 'No results yet'} />
          <StatCard label="Matches played" value={`${completed.length}`} detail={fixtures.length ? `of ${fixtures.length} scheduled` : undefined} />
          <StatCard label="Top scorer" value={h.mostLegs?.name ?? '—'} detail={h.mostLegs ? `${h.mostLegs.legsWon} legs won` : 'No results yet'} />
          <StatCard
            label="Next fixture"
            value={nextFixture ? `${name(nextFixture.player_1_id)} v ${name(nextFixture.player_2_id)}` : '—'}
            detail={nextFixture ? currentWeek?.name : 'Nothing scheduled'}
          />
        </section>

        {/* Quick actions */}
        <section aria-label="Quick actions" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <ScoreButton players={players} variant="tile" />
          </div>
          <QuickAction href="#fixtures" icon="fixtures" label="View Fixtures" />
          <QuickAction href="/playoffs/championship" icon="championship" label="Championship" />
          <QuickAction href="/playoffs/shield" icon="shield" label="Shield" />
          <QuickAction href="/tournament" icon="tournament" label="Tournaments" />
        </section>

        <section id="table" aria-label="League table" className="scroll-mt-20">
          <LeagueTable standings={standings} form={form} />
        </section>

        {/* Match centre */}
        <section aria-labelledby="match-centre" className="scroll-mt-20">
          <SectionHeading id="match-centre" title="Match Centre" />
          <div className="grid gap-8 min-[1100px]:grid-cols-[1fr_1.4fr]">
            <div id="results" className="scroll-mt-20 min-w-0">
              <h3 className="text-lg text-snow mb-3">Recent results</h3>
              {latestResults.length === 0 ? (
                <p className="rounded-2xl border border-ink-line bg-ink-panel px-5 py-10 text-center text-muted">No results yet — first darts thrown soon.</p>
              ) : (
                <div className="space-y-3">
                  {latestResults.map((f) => (
                    <MatchRow key={f.id} fixture={f} p1={playerMap.get(f.player_1_id)} p2={playerMap.get(f.player_2_id)} weekName={weekById.get(f.week_id)?.name} />
                  ))}
                </div>
              )}
            </div>
            <div id="fixtures" className="scroll-mt-20 min-w-0">
              <h3 className="text-lg text-snow mb-3">Fixtures by week</h3>
              <PublicFixtures weeks={weeks} fixtures={fixtures} players={players} />
            </div>
          </div>
        </section>

        {/* Player statistics */}
        <section aria-labelledby="player-stats">
          <SectionHeading id="player-stats" title="Player Statistics" sub="Calculated from completed league results." />
          {!h.leader ? (
            <p className="rounded-2xl border border-ink-line bg-ink-panel px-5 py-10 text-center text-muted">Statistics appear once results are in.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 min-[1100px]:grid-cols-4 gap-4">
              <StatCard label="Most legs won" value={h.mostLegs!.name} detail={`${h.mostLegs!.legsWon} legs`} />
              <StatCard
                label="Best win rate"
                value={h.bestWinRate?.row.name ?? '—'}
                detail={h.bestWinRate ? `${h.bestWinRate.pct}% · ${h.bestWinRate.row.won}/${h.bestWinRate.row.played} won` : 'Needs 3+ matches'}
              />
              <StatCard
                label="Best leg difference"
                value={h.bestLegDiff!.name}
                detail={`${h.bestLegDiff!.legDifference > 0 ? '+' : ''}${h.bestLegDiff!.legDifference}`}
              />
              <Card>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">In form</p>
                <p className="mt-2 text-xl font-extrabold text-snow leading-tight">{h.hotStreak?.row.name ?? '—'}</p>
                {h.hotStreak ? (
                  <>
                    <p className="mt-1 text-sm font-medium text-orange-400">{h.hotStreak.wins} win{h.hotStreak.wins > 1 ? 's' : ''} in a row</p>
                    <span className="flex gap-1 mt-2" aria-hidden="true">
                      {(form[h.hotStreak.row.playerId] || []).map((r, i) => <FormPill key={i} result={r} />)}
                    </span>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-muted">No winning streaks right now</p>
                )}
              </Card>
            </div>
          )}
        </section>
      </main>

      <DartsFooter />
    </div>
  );
}
