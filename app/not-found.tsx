import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl rounded-[28px] border border-ink/10 bg-white p-8 text-center shadow-panel">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Not found</p>
      <h2 className="mt-3 text-3xl font-semibold text-ink">The requested intelligence record is unavailable.</h2>
      <p className="mt-3 text-sm text-steel">Try the dashboard or distributor discovery to navigate back into the MVP.</p>
      <Link href="/" className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
        Return home
      </Link>
    </div>
  );
}

