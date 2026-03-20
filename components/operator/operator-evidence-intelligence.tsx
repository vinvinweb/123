import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { EvidenceFreshness } from "@/lib/evidence-insights";

type RollupEntity = {
  slug: string;
  name: string;
  totalItems: number;
  confidence: number;
  sparse: boolean;
  risks: string[];
  freshness: EvidenceFreshness;
  replacementWindowFlag?: boolean;
  countryName?: string;
};

type OperatorEvidenceIntelligenceProps = {
  strongestCountries: RollupEntity[];
  strongestDistributors: RollupEntity[];
  weakestCountries: RollupEntity[];
  weakestDistributors: RollupEntity[];
  ambiguitySignals: RollupEntity[];
};

export function OperatorEvidenceIntelligence({
  strongestCountries,
  strongestDistributors,
  weakestCountries,
  weakestDistributors,
  ambiguitySignals
}: OperatorEvidenceIntelligenceProps) {
  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <Card className="bg-white/96">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Evidence-backed priorities</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink">Strongest public web support</h2>
        <div className="mt-6 space-y-4">
          {strongestCountries.slice(0, 3).map((item) => (
            <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-3xl border border-ink/10 bg-panel px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{item.name}</p>
                  <p className="text-sm text-steel">{item.totalItems} public web items · confidence {item.confidence}</p>
                </div>
                <Badge tone="positive">{item.freshness}</Badge>
              </div>
            </Link>
          ))}
          {strongestDistributors.slice(0, 3).map((item) => (
            <Link key={item.slug} href={`/distributors/${item.slug}`} className="block rounded-3xl border border-ink/10 bg-white px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{item.name}</p>
                  <p className="text-sm text-steel">{item.countryName} · {item.totalItems} public web items · confidence {item.confidence}</p>
                </div>
                <div className="flex gap-2">
                  {item.replacementWindowFlag ? <Badge tone="warning">replacement signal</Badge> : null}
                  <Badge tone="positive">{item.freshness}</Badge>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <Card className="bg-white/96">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Sparse evidence watchlist</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink">Where verification should go next</h2>
        <div className="mt-6 space-y-4">
          {[...weakestCountries.slice(0, 3), ...weakestDistributors.slice(0, 3)].map((item) => (
            <Link
              key={item.slug}
              href={item.countryName ? `/distributors?evidenceSupport=weak` : `/countries?evidenceSupport=weak`}
              className="interactive-press block rounded-3xl border border-ink/10 bg-panel px-5 py-4 hover:border-black/[0.08]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{item.name}</p>
                  <p className="text-sm text-steel">{item.totalItems} public web items · {item.sparse ? "evidence sparse" : "not yet refreshed"}</p>
                </div>
                <Badge tone="warning">{item.freshness}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <Card className="bg-white/96">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Ambiguity and risk</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink">Signals needing operator judgment</h2>
        <div className="mt-6 space-y-4">
          {ambiguitySignals.slice(0, 6).map((item) => (
            <Link
              key={item.slug}
              href={item.countryName
                ? `/search?mode=CONTEXT&distributor=${item.slug}&prompt=${encodeURIComponent(`Assess ambiguity and conflict signals for ${item.name}.`)}`
                : `/search?mode=CONTEXT&country=${item.slug}&prompt=${encodeURIComponent(`Assess ambiguity and risk signals for ${item.name}.`)}`}
              className="interactive-press block rounded-3xl border border-signal/10 bg-signal/5 px-5 py-4 hover:border-signal/20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold text-ink">{item.name}</p>
                <Badge tone="warning">{item.freshness}</Badge>
              </div>
              <p className="mt-3 text-sm leading-7 text-ink">{item.risks[0]}</p>
            </Link>
          ))}
        </div>
      </Card>

      <Card className="bg-white/96">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Replacement opportunity visibility</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink">Where public web signals may support timing</h2>
        <div className="mt-6 space-y-4">
          {strongestCountries.filter((item) => item.replacementWindowFlag).slice(0, 2).map((item) => (
            <Link
              key={item.slug}
              href={`/search?mode=ACTION&country=${item.slug}&prompt=${encodeURIComponent(`What is the best next move for the replacement opportunity in ${item.name}?`)}`}
              className="interactive-press block rounded-3xl border border-ink/10 bg-panel px-5 py-4 hover:border-black/[0.08]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold text-ink">{item.name}</p>
                <Badge tone="warning">replacement signal</Badge>
              </div>
              <p className="mt-3 text-sm text-steel">{item.totalItems} public web items · confidence {item.confidence}</p>
            </Link>
          ))}
          {strongestDistributors.filter((item) => item.replacementWindowFlag).slice(0, 3).map((item) => (
            <Link
              key={item.slug}
              href={`/search?mode=ACTION&distributor=${item.slug}&prompt=${encodeURIComponent(`How should we act on the replacement opportunity around ${item.name}?`)}`}
              className="interactive-press block rounded-3xl border border-ink/10 bg-white px-5 py-4 hover:border-black/[0.08]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold text-ink">{item.name}</p>
                <Badge tone="warning">replacement signal</Badge>
              </div>
              <p className="mt-3 text-sm text-steel">{item.countryName} · {item.totalItems} public web items</p>
            </Link>
          ))}
        </div>
      </Card>
    </section>
  );
}
