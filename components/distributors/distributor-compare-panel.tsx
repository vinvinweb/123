import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buildDistributorCapabilityIntelligence } from "@/lib/distributor-enrichment";
import { buildDistributorOfficialValidationSummary, buildDistributorRegistrySnapshot } from "@/lib/registry-intelligence";
import { summarizePublicWebEvidence } from "@/lib/evidence-insights";
import type { Distributor } from "@/lib/types";

export function DistributorComparePanel({ distributors }: { distributors: Distributor[] }) {
  if (distributors.length < 2) return null;

  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Distributor compare</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Side-by-side distributor working view</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            Compare canonical company identity, distributor fit, official-source validation, capability depth, public web evidence, risks, and next actions without reducing the decision to a score-only table.
          </p>
        </div>
        <Badge tone="operator">{distributors.length} distributors</Badge>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {distributors.map((distributor) => {
          const registry = buildDistributorRegistrySnapshot(distributor);
          const officialValidation = buildDistributorOfficialValidationSummary(distributor, registry);
          const summary = summarizePublicWebEvidence(distributor.evidence.filter((item) => item.sourceType.startsWith("public web /")), "distributor");
          const capability = buildDistributorCapabilityIntelligence(distributor);

          return (
            <div key={distributor.slug} className="rounded-[28px] border border-black/[0.05] bg-panel/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{distributor.name}</p>
                  <p className="text-sm text-steel">{distributor.countryName}</p>
                </div>
                <Badge tone={distributor.score.tier.startsWith("A") ? "positive" : "neutral"}>{distributor.score.tier}</Badge>
              </div>
              <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
                <p><span className="font-semibold text-ink">Canonical identity:</span> {distributor.canonicalCompany?.canonicalCompanyName ?? "Not yet stabilized"}</p>
                <p><span className="font-semibold text-ink">Distributor fit snapshot:</span> {distributor.score.suggestedAction}</p>
                <p><span className="font-semibold text-ink">Official-source fit:</span> {registry.readinessStatus}</p>
                <p><span className="font-semibold text-ink">Official validation mapping:</span> {officialValidation.interpretation}</p>
                <p><span className="font-semibold text-ink">Official-source quality:</span> {registry.officialSourceQuality.summary}</p>
                <p><span className="font-semibold text-ink">Public web evidence:</span> {summary.sparse ? "Evidence support remains sparse" : summary.topSignals[0] ?? "Some support visible"}</p>
                <p><span className="font-semibold text-ink">Capability inference:</span> {capability.topImplications[0]}</p>
                <p><span className="font-semibold text-ink">Candidate coverage context:</span> {distributor.coverage}</p>
                <p><span className="font-semibold text-ink">Organizational maturity:</span> {capability.organizationalMaturitySignals[0] ?? "Still thinly evidenced"}</p>
                <p><span className="font-semibold text-ink">Key signal:</span> {summary.opportunities[0] ?? distributor.score.strengths[0] ?? "No standout signal yet."}</p>
                <p><span className="font-semibold text-ink">Risk / ambiguity:</span> {summary.risks[0] ?? distributor.score.risks[0] ?? "No major ambiguity recorded yet."}</p>
                <p><span className="font-semibold text-ink">Suggested next action:</span> {distributor.score.suggestedAction}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
