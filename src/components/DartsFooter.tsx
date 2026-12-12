import Link from 'next/link';
import { Logo } from './Icons';

const LINKS = [
  { href: '/darts#table', label: 'League table' },
  { href: '/darts#fixtures', label: 'Fixtures' },
  { href: '/playoffs/championship', label: 'Championship' },
  { href: '/playoffs/shield', label: 'Shield' },
  { href: '/tournament', label: 'Tournaments' },
  { href: '/pool', label: 'MP Mess Pool' },
  { href: '/', label: 'MP Mess home' },
];

export default function DartsFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 border-t border-ink-line bg-ink-panel">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-muted">Season {year} · 9 league weeks + Finals Night</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-1 gap-y-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex items-center min-h-[44px] px-2.5 rounded-lg text-sm font-medium text-muted hover:text-snow">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-ink-line py-4 text-center text-xs text-muted">MP Mess Darts &copy; {year}. All rights reserved.</p>
    </footer>
  );
}
