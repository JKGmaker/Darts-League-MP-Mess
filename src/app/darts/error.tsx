'use client';

import Link from 'next/link';

// Shown if the darts page crashes while rendering.
export default function DartsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="theme-darts bg-ink min-h-screen flex items-center justify-center px-4">
      <div role="alert" className="max-w-md w-full rounded-2xl border border-ink-line bg-ink-panel p-6 text-center space-y-4">
        <h1 className="text-2xl text-snow">Something went wrong</h1>
        <p className="text-muted">We couldn’t load the league right now. Please try again.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="min-h-[44px] px-5 rounded-[11px] bg-orange-400 hover:bg-orange-500 text-[#15191F] font-bold">
            Try again
          </button>
          <Link href="/" className="inline-flex items-center min-h-[44px] px-5 rounded-[11px] border border-ink-line text-snow font-bold hover:bg-ink-raised">
            MP Mess home
          </Link>
        </div>
      </div>
    </div>
  );
}
