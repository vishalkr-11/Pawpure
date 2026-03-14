// ─────────────────────────────────────────────────────────────────────────────
// app/loading.js — global Suspense fallback
// ─────────────────────────────────────────────────────────────────────────────

export default function GlobalLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-brand-secondary" />
          <div className="absolute inset-0 rounded-full border-2 border-t-brand-accent animate-spin" />
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">Loading…</p>
      </div>
    </div>
  );
}
