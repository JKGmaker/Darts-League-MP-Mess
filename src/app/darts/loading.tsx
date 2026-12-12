// Shown while the live league data loads.
export default function Loading() {
  const block = 'rounded-2xl border border-ink-line bg-ink-panel animate-pulse';
  return (
    <div className="theme-darts bg-ink min-h-screen" aria-busy="true" aria-label="Loading league data">
      <div className="h-16 border-b border-ink-line" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 space-y-6">
        <div className="h-40 sm:h-56 rounded-2xl bg-ink-panel animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 min-[1100px]:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`${block} h-28`} />)}
        </div>
        <div className={`${block} h-96`} />
        <p className="text-center text-sm text-muted">Loading the latest standings…</p>
      </div>
    </div>
  );
}
