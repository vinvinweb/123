import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { SourceCoverageSummary } from "@/lib/types";

type SourceCoverageCardProps = {
  title: string;
  description: string;
  sourceCoverage: SourceCoverageSummary;
};

export function SourceCoverageCard({ title, description, sourceCoverage }: SourceCoverageCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Source coverage</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone="operator">{sourceCoverage.sourceFamiliesUsed.length} source families</Badge>
      </div>

      <p className="mt-5 text-sm leading-7 text-ink">{sourceCoverage.summary}</p>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Source connectors</p>
          <Badge tone="operator">
            {sourceCoverage.connectors.filter((item) => item.state === "connected").length} connected
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sourceCoverage.connectors.map((connector) => (
            <div key={connector.family} className="rounded-[18px] border border-black/[0.05] bg-white/80 px-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{connector.family}</p>
                <Badge tone={connector.state === "connected" ? "positive" : connector.state === "available" ? "neutral" : "warning"}>
                  {connector.state}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-steel">
                {connector.rawLeadCount} raw leads · {connector.enrichedCandidateCount} enriched · {connector.evidenceQualityLabel} evidence quality
              </p>
              <p className="mt-2 text-sm leading-6 text-steel">{connector.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {sourceCoverage.contributions.length ? sourceCoverage.contributions.map((item) => (
          <div key={item.sourceFamily} className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-base font-semibold text-ink">{item.sourceFamily}</p>
              <Badge tone="neutral">{item.rawLeadCount} leads</Badge>
            </div>
            <p className="mt-3 text-sm leading-7 text-steel">{item.enrichedCandidateCount} enriched candidates</p>
          </div>
        )) : (
          <p className="text-sm leading-7 text-steel">No product-visible source-family contribution is available yet.</p>
        )}
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Source gaps</p>
        <div className="mt-4 space-y-3">
          {[...sourceCoverage.connectorGaps, ...sourceCoverage.sourceGaps].length ? [...sourceCoverage.connectorGaps, ...sourceCoverage.sourceGaps].map((item) => (
            <p key={item} className="text-sm leading-7 text-steel">{item}</p>
          )) : (
            <p className="text-sm leading-7 text-steel">No major source-family gap is currently visible in this view.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
