export default function PortfolioSkeleton() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="border-b border-slate-800/70 bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-800" />
            <div className="h-4 w-28 animate-pulse rounded bg-slate-800" />
          </div>
          <div className="hidden gap-4 md:flex">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-4 w-16 animate-pulse rounded bg-slate-800/80"
              />
            ))}
          </div>
          <div className="h-9 w-32 animate-pulse rounded-xl bg-slate-800" />
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-20 px-4 py-16 sm:px-6">
        {/* Hero skeleton */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="h-7 w-44 animate-pulse rounded-full bg-slate-800" />
            <div className="h-12 w-3/4 animate-pulse rounded-xl bg-slate-800" />
            <div className="h-6 w-1/2 animate-pulse rounded-lg bg-slate-800/80" />
            <div className="space-y-2">
              <div className="h-4 w-full max-w-xl animate-pulse rounded bg-slate-800/70" />
              <div className="h-4 w-5/6 max-w-lg animate-pulse rounded bg-slate-800/70" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-10 w-36 animate-pulse rounded-xl bg-slate-800" />
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-800" />
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-800" />
            </div>
          </div>
          <div className="flex lg:col-span-4 lg:justify-end">
            <div className="h-56 w-56 animate-pulse rounded-3xl bg-slate-900 border border-slate-800 sm:h-64 sm:w-64" />
          </div>
        </div>

        {/* Skills skeleton */}
        <div className="space-y-6">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-800" />
          <div className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((card) => (
              <div
                key={card}
                className="h-40 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6"
              />
            ))}
          </div>
        </div>

        {/* Projects skeleton */}
        <div className="space-y-6">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-800" />
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((card) => (
              <div
                key={card}
                className="h-80 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/50"
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
