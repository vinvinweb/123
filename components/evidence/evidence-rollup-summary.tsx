import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { EvidenceFreshness } from "@/lib/evidence-insights";
import { formatDate } from "@/lib/utils";

type RollupItem = {
  slug: string;
  name: string;
  totalItems: number;
  confidence: number;
  freshness: EvidenceFreshness;
  refreshedAt?: string;
  countryName?: string;
};

type EvidenceRollupSummaryProps = {
  title: string;
  description: string;
  totalPublicWebEvidenceItems: number;
  recentlyRefreshedCountries: RollupItem[];
  recentlyRefreshedDistributors: RollupItem[];
  strongestCountries: RollupItem[];
  strongestDistributors: RollupItem[];
  weakestCountries: RollupItem[];
  weakestDistributors: RollupItem[];
};

function toneForFreshness(freshness: EvidenceFreshness) {
  if (freshness === "fresh") return "positive" as const;
  if (freshness === "stale" || freshness === "not yet refreshed") return "warning" as const;
  return "neutral" as const;
}

export function EvidenceRollupSummary({
  title,
  description,
  totalPublicWebEvidenceItems,
  recentlyRefreshedCountries,
  recentlyRefreshedDistributors,
  strongestCountries,
  strongestDistributors,
  weakestCountries,
  weakestDistributors
}: EvidenceRollupSummaryProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Public web evidence summary</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <div className="rounded-3xl bg-panel px-5 py-4">
          <p className="text-sm text-steel">Total public web evidence items</p>
          <p className="mt-2 text-4xl font-semibold tracking-[-0.03em] text-ink">{totalPublicWebEvidenceItems}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Recently refreshed countries</p>
          <div className="mt-4 space-y-3">
            {recentlyRefreshedCountries.length ? recentlyRefreshedCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-3xl border border-ink/10 bg-white px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.refreshedAt ? formatDate(item.refreshedAt) : "Not yet refreshed"}</p>
                  </div>
                  <Badge tone={toneForFreshness(item.freshness)}>{item.freshness}</Badge>
                </div>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country public web refresh has been completed yet.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Recently refreshed distributors</p>
          <div className="mt-4 space-y-3">
            {recentlyRefreshedDistributors.length ? recentlyRefreshedDistributors.map((item) => (
              <Link key={item.slug} href={`/distributors/${item.slug}`} className="block rounded-3xl border border-ink/10 bg-white px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.refreshedAt ? formatDate(item.refreshedAt) : "Not yet refreshed"}</p>
                  </div>
                  <Badge tone={toneForFreshness(item.freshness)}>{item.freshness}</Badge>
                </div>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No distributor public web refresh has been completed yet.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Strongest externally supported</p>
          <div className="mt-4 space-y-3">
            {[...strongestCountries.slice(0, 2), ...strongestDistributors.slice(0, 2)].map((item) => (
              <Link
                key={item.slug}
                href={item.countryName ? `/distributors/${item.slug}` : `/countries/${item.slug}`}
                className="interactive-press block rounded-3xl border border-ink/10 bg-white px-4 py-4 hover:border-black/[0.08]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.totalItems} public web items · confidence {item.confidence}</p>
                  </div>
                  <Badge tone="positive">{item.freshness}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Needs more verification</p>
          <div className="mt-4 space-y-3">
            {[...weakestCountries.slice(0, 2), ...weakestDistributors.slice(0, 2)].map((item) => (
              <Link
                key={item.slug}
                href={item.countryName ? `/distributors?evidenceSupport=weak` : `/countries?evidenceSupport=weak`}
                className="interactive-press block rounded-3xl border border-ink/10 bg-white px-4 py-4 hover:border-black/[0.08]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.totalItems} public web items · {item.confidence ? `confidence ${item.confidence}` : "not yet refreshed"}</p>
                  </div>
                  <Badge tone="warning">{item.freshness}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
