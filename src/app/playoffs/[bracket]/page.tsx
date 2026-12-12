import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Player, Fixture, PlayoffSettings, PlayoffMatchRow, Bracket } from '@/types';
import { resolveBracket, bracketChampion, buildSeeds, seedRangeLabel, BRACKET_META } from '@/lib/playoffs';
import BracketView from '@/components/BracketView';
import DartsNav from '@/components/DartsNav';
import DartsFooter from '@/components/DartsFooter';
import Icon from '@/components/Icons';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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
  const seedRange = seedRangeLabel(bracket, buildSeeds(players, fixtures, settings).length);
  const locked = !!settings?.playoffs_locked;
  const isChampionship = bracket === 'championship';

  return (
    <div className="theme-darts bg-ink min-h-screen">
      <DartsNav players={players} />
      <header className={`relative overflow-hidden border-b ${isChampionship ? 'border-orange-400/30' : 'border-pitch-600/40'}`}>
        <div className={`absolute inset-0 ${isChampionship ? 'bg-gradient-to-br from-[#2A2A24] via-ink to-ink' : 'bg-gradient-to-br from-[#13281F] via-ink to-ink'}`} />
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-[420px] aspect-square dartboard-bg" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <Link href="/darts" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-muted hover:text-snow transition-colors">
            ← Back to League
          </Link>
          <div className="mt-3 flex items-end gap-3">
            <span className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl border ${isChampionship ? 'border-orange-400/50 text-orange-400' : 'border-pitch-600/60 text-pitch-400'} bg-ink-panel`}>
              <Icon name={isChampionship ? 'championship' : 'shield'} className="w-8 h-8" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Finals Night · Week 10</p>
              <h1 className="text-4xl sm:text-6xl font-bold text-snow leading-none">{meta.title}</h1>
              <p className={`mt-1 text-sm font-bold ${isChampionship ? 'text-orange-400' : 'text-pitch-400'}`}>
                Play-offs · {seedRange}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        {champion && (
          <div className="rounded-2xl border border-orange-400/60 bg-gradient-to-r from-orange-400/15 via-ink-panel to-ink-panel p-6 text-center shadow-lg shadow-black/30">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">{meta.title} Winner</p>
            <p className="mt-1 text-3xl font-extrabold text-snow">{champion.name}</p>
          </div>
        )}

        <p className="text-sm text-muted leading-relaxed">{meta.note}
          {seedRange !== meta.seedRange && ' Seeds missing this season count as byes, so the players drawn against them go straight through.'}
        </p>

        <BracketView bracket={bracket} matches={resolved} locked={locked} />

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/playoffs/${isChampionship ? 'shield' : 'championship'}`}
            className="px-5 rounded-[11px] text-sm font-bold bg-ink-panel border border-ink-line text-snow hover:bg-ink-raised min-h-[44px] inline-flex items-center transition-colors"
          >
            View {isChampionship ? 'Shield' : 'Championship'} →
          </Link>
          <Link
            href="/darts"
            className="px-5 rounded-[11px] text-sm font-bold bg-ink-panel border border-ink-line text-snow hover:bg-ink-raised min-h-[44px] inline-flex items-center transition-colors"
          >
            League Table
          </Link>
        </div>
      </main>

      <DartsFooter />
    </div>
  );
}
