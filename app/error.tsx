"use client";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-[28px] border border-signal/20 bg-white p-8 text-center shadow-panel">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-signal">Error state</p>
      <h2 className="mt-3 text-3xl font-semibold text-ink">Something interrupted the intelligence flow.</h2>
      <p className="mt-3 text-sm text-steel">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
      >
        Retry
      </button>
    </div>
  );
}

