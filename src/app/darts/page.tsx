import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { calculateStandings } from '@/lib/utils';
import { Player, Week, Fixture } from '@/types';
import LeagueTable from '@/components/LeagueTable';
import PublicFixtures from '@/components/PublicFixtures';
import ScoreButton from '@/components/ScoreButton';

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

export default async function DartsHomePage() {
  const { players, weeks, fixtures } = await getData();
  const standings = calculateStandings(players, fixtures);

  return (
    <div className="min-h-screen bg-[#090d0b] text-slate-100">
      <header className="relative isolate min-h-[520px] overflow-hidden border-b border-emerald-900/40">
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('/hero.jpg')" }} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,10,8,.97)_0%,rgba(5,10,8,.82)_48%,rgba(5,10,8,.30)_100%),linear-gradient(0deg,#090d0b_0%,transparent_55%)]" />
        <div className="absolute right-[-7rem] top-12 -z-10 h-80 w-80 rounded-full border-[22px] border-emerald-500/10 shadow-[0_0_0_18px_rgba(225,29,72,.06),0_0_0_45px_rgba(16,185,129,.04)] sm:right-12 sm:h-[28rem] sm:w-[28rem]" />
        <div className="mx-auto flex min-h-[520px] max-w-7xl items-end px-5 pb-12 pt-28 sm:px-8 lg:pb-16">
          <div className="max-w-3xl">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-slate-200 backdrop-blur transition hover:border-emerald-400/50 hover:text-white">
              <span aria-hidden="true">←</span> MP Mess Home
            </Link>
            <div className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[.28em] text-emerald-300">
              <span className="h-px w-9 bg-emerald-400" /> The home of the competition
            </div>
            <h1 className="font-display text-6xl font-bold uppercase leading-[.88] tracking-tight text-white drop-shadow-2xl sm:text-8xl">
              MP Mess <span className="block text-emerald-400">Darts</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Fixtures, league standings and match results. Follow the competition and see who's climbing the table.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pool" className="rounded-lg border border-white/15 bg-black/30 px-4 py-2.5 text-sm font-bold text-slate-200 backdrop-blur transition hover:border-sky-400/60 hover:text-white">
                🎱 Switch to MP Mess Pool
              </Link>
              <Link href="/tournament" className="rounded-lg border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-sm font-bold text-emerald-200 transition hover:bg-emerald-900/70">
                🏆 One-Day Tournaments
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-9 sm:px-8 sm:py-12">
        <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="flex flex-col justify-center rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-900/50 to-[#101915] p-6 shadow-xl shadow-black/20 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-300">Ready to play?</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Record your latest match</h2>
            <p className="mt-2 text-sm text-slate-300">Enter your score and keep the league table up to date.</p>
            <div className="mt-5"><ScoreButton players={players} /></div>
          </div>
          <Link href="/playoffs/championship" className="group flex items-center justify-between rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-950/70 to-[#171012] p-6 transition hover:-translate-y-1 hover:border-rose-400/60 hover:shadow-xl hover:shadow-rose-950/30">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-rose-300">The main event</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Championship</h2>
              <p className="mt-1 text-sm text-slate-400">Play-offs · Seeds 1–8</p>
              <span className="mt-5 inline-flex text-sm font-bold text-rose-300">View bracket <span className="ml-2 transition group-hover:translate-x-1">→</span></span>
            </div>
            <span className="text-5xl opacity-90" aria-hidden="true">🏆</span>
          </Link>
          <Link href="/playoffs/shield" className="group flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/70 to-[#101713] p-6 transition hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-xl hover:shadow-emerald-950/30">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-300">Every leg counts</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Shield</h2>
              <p className="mt-1 text-sm text-slate-400">Play-offs · Seeds 9–17</p>
              <span className="mt-5 inline-flex text-sm font-bold text-emerald-300">View bracket <span className="ml-2 transition group-hover:translate-x-1">→</span></span>
            </div>
            <span className="text-5xl opacity-90" aria-hidden="true">🛡️</span>
          </Link>
        </section>

        <section className="scroll-mt-6">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-400">The leaderboard</p><h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">League standings</h2></div>
            <span className="hidden rounded-full border border-emerald-800/60 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 sm:inline-flex">Current season</span>
          </div>
          <LeagueTable standings={standings} />
        </section>
        <section className="scroll-mt-6">
          <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-400">Stay in the game</p><h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Fixtures &amp; results</h2></div>
          <PublicFixtures weeks={weeks} fixtures={fixtures} players={players} />
        </section>
      </main>
      <footer className="border-t border-emerald-900/30 bg-black/20 px-4 py-7 text-center text-xs text-slate-500">
        <p className="font-semibold uppercase tracking-[.18em] text-slate-400">MP Mess Darts</p>
        <p className="mt-2">© {new Date().getFullYear()} MP Mess. All rights reserved.</p>
      </footer>
    </div>
  );
}
