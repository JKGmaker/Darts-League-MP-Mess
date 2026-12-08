import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { calculateStandings, recentForm, isFinalsNight, leagueHighlights } from '@/lib/utils';
import { Player, Week, Fixture } from '@/types';
import LeagueTable, { FormPill } from '@/components/LeagueTable';
import PublicFixtures, { MatchRow } from '@/components/PublicFixtures';
import ScoreButton from '@/components/ScoreButton';
import Dartboard from '@/components/Dartboard';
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

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`darts-card rounded-2xl border border-ink-line bg-ink-panel p-5 sm:p-6 ${className}`}>{children}</div>;
}

function StatCard({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <Card className="stat-card relative min-h-[132px] overflow-hidden">
      <span className="stat-card-mark" aria-hidden="true" />
      <p className="relative text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="relative mt-3 text-2xl sm:text-[26px] font-extrabold text-snow leading-tight break-words">{value}</p>
      {detail && <p className="relative mt-2 text-sm font-semibold text-gold-400">{detail}</p>}
    </Card>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: 'fixtures' | 'championship' | 'shield' | 'tournament'; label: string }) {
  return (
    <Link
      href={href}
      className="quick-action group flex flex-col items-center justify-center gap-3 min-h-[112px] p-5 rounded-2xl border border-ink-line bg-ink-panel text-snow font-bold text-center hover:bg-ink-raised hover:border-gold-400/60 transition-all"
    >
      <span className="quick-action-icon inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gold-400/10 text-gold-400 group-hover:bg-gold-400 group-hover:text-ink transition-colors">
        <Icon name={icon} className="w-6 h-6" />
      </span>
      <span>{label}</span>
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
      <header className="darts-hero relative isolate overflow-hidden border-b border-ink-line">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/darts-hero.svg')" }} aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/45" aria-hidden="true" />
        <div className="absolute inset-0 darts-hero-grid" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-gold-400">
              <span className="w-2 h-2 rounded-full bg-pitch-400 shadow-[0_0_14px_rgba(32,166,117,.8)]" />
              {currentWeek ? (isFinalsNight(currentWeek) ? 'Finals Night' : `Now playing · ${currentWeek.name}`) : 'Official league'}
            </p>
            <h1 className="mt-5 text-5xl sm:text-7xl lg:text-[82px] text-snow leading-[0.92] tracking-[-0.055em]">
              MP MESS <span className="block text-gold-400">DARTS</span>
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-xl leading-relaxed text-slate-300">
              The home of competitive darts. Follow the standings, track every result and see who makes Finals Night.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ScoreButton players={players} />
              <Link href="#table" className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 font-bold text-snow hover:bg-white/10">
                View league table <span className="ml-3 text-gold-400" aria-hidden="true">↓</span>
              </Link>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-300">
            <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2">League standings</span>
            <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2">Weekly fixtures</span>
            <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2">Championship & Shield</span>
          </div>
        </div>
      </header>

      <main className="darts-main relative mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-14">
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
          <div className="section-kicker mb-4">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold-400">The standings</span>
            <span className="hidden sm:block h-px flex-1 bg-gradient-to-r from-gold-400/35 to-transparent" />
          </div>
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

        {/* Finals night callout */}
        <section className="finals-callout relative overflow-hidden rounded-2xl border border-gold-400/25 bg-ink-panel p-6 sm:p-8">
          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-400">The season finale</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-snow">One league. Two trophies. One Finals Night.</h2>
              <p className="mt-2 text-sm sm:text-base text-muted">The top eight compete for the Championship, while positions 9–17 battle for the Shield.</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/playoffs/championship" className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-gold-400 px-5 font-extrabold text-ink hover:bg-gold-500">Championship <span className="ml-2">→</span></Link>
              <Link href="/playoffs/shield" className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-ink-line bg-ink-raised px-5 font-extrabold text-snow hover:border-pitch-400/60">Shield <span className="ml-2">→</span></Link>
            </div>
          </div>
          <div className="finals-callout-watermark" aria-hidden="true">180</div>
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
                    <p className="mt-1 text-sm font-medium text-gold-400">{h.hotStreak.wins} win{h.hotStreak.wins > 1 ? 's' : ''} in a row</p>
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
