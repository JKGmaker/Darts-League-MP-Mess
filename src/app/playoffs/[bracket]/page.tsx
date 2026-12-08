import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Player, Fixture, PlayoffSettings, PlayoffMatchRow, Bracket } from '@/types';
import { resolveBracket, bracketChampion, BRACKET_META } from '@/lib/playoffs';
import BracketView from '@/components/BracketView';

export const revalidate = 30;

const VALID: Bracket[] = ['championship', 'shield'];

async function getData() {
  const [{ data: players }, { data: fixtures }, { data: settings }, { data: matches }] = await Promise.all([
    supabase.from('players').select('*').order('name'),
    supabase.from('fixtures').select('*'),
    supabase.from('playoff_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('playoff_matches').select('*'),
  ]);
  return {
    players: (players as Player[]) || [],
    fixtures: (fixtures as Fixture[]) || [],
    settings: (settings as PlayoffSettings) || null,
    matches: (matches as PlayoffMatchRow[]) || [],
  };
}

export default async function PlayoffPage({ params }: { params: { bracket: string } }) {
  const bracket = params.bracket as Bracket;
  if (!VALID.includes(bracket)) notFound();

  const { players, fixtures, settings, matches } = await getData();
  const resolved = resolveBracket(bracket, players, fixtures, settings, matches);
  const champion = bracketChampion(resolved);
  const meta = BRACKET_META[bracket];
  const locked = !!settings?.playoffs_locked;
  const isChampionship = bracket === 'championship';

  return (
    <div className="min-h-screen bg-charcoal-950">
      <header className={`relative overflow-hidden border-b ${isChampionship ? 'border-gold-500/30' : 'border-board-500/30'}`}>
        <div className={`absolute inset-0 ${isChampionship ? 'bg-gradient-to-br from-oche-900 via-charcoal-950 to-charcoal-950' : 'bg-gradient-to-br from-board-900 via-charcoal-950 to-charcoal-950'}`} />
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-[420px] aspect-square dartboard-bg" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <Link href="/darts" className="inline-flex items-center min-h-[40px] text-sm font-semibold text-gray-400 hover:text-white transition-colors">
            ← Back to League
          </Link>
          <div className="mt-3 flex items-end gap-3">
            <span className="text-5xl">{isChampionship ? '🏆' : '🛡️'}</span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-400">Finals Night · Week 10</p>
              <h1 className="section-title text-4xl sm:text-6xl font-bold text-white leading-none">{meta.title}</h1>
              <p className={`mt-1 text-sm font-bold ${isChampionship ? 'text-gold-400' : 'text-board-400'}`}>
                Play-offs · {meta.seedRange}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {champion && (
          <div className="rounded-2xl border border-gold-500/60 bg-gradient-to-r from-gold-500/20 via-gold-500/10 to-transparent p-6 text-center shadow-lg shadow-gold-500/10">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold-400">{meta.title} Winner</p>
            <p className="section-title mt-1 text-3xl font-bold text-white">👑 {champion.name}</p>
          </div>
        )}

        <p className="text-sm text-gray-400 leading-relaxed">{meta.note}</p>

        <BracketView bracket={bracket} matches={resolved} locked={locked} />

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/playoffs/${isChampionship ? 'shield' : 'championship'}`}
            className="px-5 py-2.5 rounded-lg text-sm font-bold bg-charcoal-900 border border-white/10 text-gray-200 hover:bg-charcoal-800 min-h-[44px] inline-flex items-center transition-colors"
          >
            View {isChampionship ? 'Shield' : 'Championship'} →
          </Link>
          <Link
            href="/darts"
            className="px-5 py-2.5 rounded-lg text-sm font-bold bg-charcoal-900 border border-white/10 text-gray-200 hover:bg-charcoal-800 min-h-[44px] inline-flex items-center transition-colors"
          >
            League Table
          </Link>
        </div>
      </main>

      <footer className="border-t border-white/10 mt-12 py-6 text-center text-xs text-gray-600">
        <p>MP Mess Darts League &copy; {new Date().getFullYear()}. All rights reserved.</p>
      </footer>
    </div>
  );
}
