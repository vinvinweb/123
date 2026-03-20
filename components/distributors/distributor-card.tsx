import { CompareToggle } from "@/components/decision/compare-toggle";
import { DecisionStateControls } from "@/components/decision/decision-state-controls";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { buildDistributorCapabilityIntelligence } from "@/lib/distributor-enrichment";
import type { Distributor } from "@/lib/types";

export function DistributorCard({ distributor }: { distributor: Distributor }) {
  const isPriority = distributor.score.tier.startsWith("A");
  const capability = buildDistributorCapabilityIntelligence(distributor);

  return (
    <Card className="flex h-full flex-col justify-between bg-white/94">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{distributor.countryName}</p>
            <h3 className="mt-3 text-[1.7rem] font-semibold tracking-[-0.03em] text-ink">{distributor.name}</h3>
            {distributor.canonicalCompany ? (
              <p className="mt-2 text-sm text-steel">
                Canonical: {distributor.canonicalCompany.canonicalCompanyName} · {distributor.canonicalCompany.canonicalMatchConfidence}
              </p>
            ) : null}
          </div>
          <Badge tone={isPriority ? "positive" : "neutral"}>{distributor.score.tier}</Badge>
        </div>
        <p className="mt-4 text-sm leading-7 text-steel">{distributor.relevance}</p>
        <div className="mt-6 grid gap-4 text-sm leading-7 text-steel">
          <p><span className="font-semibold text-ink">Coverage:</span> {distributor.coverage}</p>
          <p><span className="font-semibold text-ink">Portfolio:</span> {distributor.portfolioSummary}</p>
          <p><span className="font-semibold text-ink">Confidence:</span> {distributor.confidence}</p>
          <p><span className="font-semibold text-ink">Capability:</span> {capability.topImplications[0]}</p>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
          <p className="text-sm text-steel">Score</p>
          <p className="mt-1 text-4xl font-semibold tracking-[-0.04em] text-ink">{distributor.score.totalScore}</p>
          </div>
          <LinkButton href={`/distributors/${distributor.slug}`} variant="secondary">
            Review detail
          </LinkButton>
        </div>
        <div className="flex flex-wrap gap-2">
          <CompareToggle slug={distributor.slug} label="Add to compare" />
        </div>
        <DecisionStateControls entityType="distributor" entitySlug={distributor.slug} initialState={distributor.decisionState} />
      </div>
    </Card>
  );
}
