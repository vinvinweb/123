import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { DiscoveryIteration } from "@/lib/types";

type DiscoveryIterationCardProps = {
  title: string;
  description: string;
  iteration: DiscoveryIteration;
};

export function DiscoveryIterationCard({ title, description, iteration }: DiscoveryIterationCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Discovery iteration</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone="operator">Pass {iteration.currentDiscoveryPass}</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Raw leads</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{iteration.rawLeadsFound}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Deduped leads</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{iteration.dedupedLeads}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Relevant candidates</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{iteration.relevantCandidates}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Viable candidates</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{iteration.viableCandidates}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.8fr,1.2fr]">
        <div className="rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Source types used</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {iteration.sourceTypesUsed.map((item) => (
              <Badge key={item} tone="neutral">{item}</Badge>
            ))}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Coverage gaps</p>
          <div className="mt-4 space-y-3">
            {iteration.coverageGaps.map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Source-family contribution</p>
          <Badge tone="operator">{iteration.sourceCoverage.connectors.filter((item) => item.state === "connected").length} connected connectors</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {iteration.sourceCoverage.contributions.map((item) => (
            <div key={item.sourceFamily} className="rounded-[18px] border border-black/[0.05] bg-white/80 px-4 py-3">
              <p className="font-semibold text-ink">{item.sourceFamily}</p>
              <p className="mt-1 text-sm text-steel">{item.rawLeadCount} raw leads · {item.enrichedCandidateCount} enriched</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {iteration.sourceCoverage.connectors.slice(0, 4).map((item) => (
            <div key={item.family} className="rounded-[18px] border border-black/[0.05] bg-white/80 px-4 py-3">
              <p className="font-semibold text-ink">{item.family}</p>
              <p className="mt-1 text-sm text-steel">{item.state} · {item.evidenceQualityLabel} quality</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Next discovery expansion</p>
        <div className="mt-4 space-y-3">
          {iteration.nextExpansionActions.map((item) => (
            <p key={item} className="text-sm leading-7 text-ink">{item}</p>
          ))}
        </div>
      </div>
    </Card>
  );
}
