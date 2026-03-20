import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { RefreshDeltaSummary } from "@/lib/types";

type RefreshChangeCardProps = {
  title: string;
  description: string;
  summary: RefreshDeltaSummary;
};

function toneForReevaluation(status: RefreshDeltaSummary["reevaluationStatus"]) {
  if (status === "strengthens current conclusions") return "positive" as const;
  if (status === "weakens current conclusions") return "warning" as const;
  if (status === "suggests more enrichment is needed") return "operator" as const;
  return "neutral" as const;
}

export function RefreshChangeCard({ title, description, summary }: RefreshChangeCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">What changed since last refresh</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone={toneForReevaluation(summary.reevaluationStatus)}>{summary.reevaluationStatus}</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">New evidence items</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{summary.newEvidenceItemsFound}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">New supporting signals</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{summary.newSupportingSignals.length}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">New ambiguity / risk</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{summary.newRiskSignals.length}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Freshness shift</p>
          <p className="mt-2 text-base font-semibold text-ink">{summary.changedFreshnessState ?? "No visible change"}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-sm leading-7 text-ink">{summary.reevaluationSummary}</p>
        {summary.validationSupportChange ? (
          <p className="mt-3 text-sm leading-7 text-steel">Validation support: {summary.validationSupportChange}</p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Signal changes</p>
          <div className="mt-4 space-y-3">
            {summary.newSupportingSignals.map((item) => (
              <p key={item} className="text-sm leading-7 text-ink">{item}</p>
            ))}
            {summary.newRiskSignals.map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
            {!summary.newSupportingSignals.length && !summary.newRiskSignals.length ? (
              <p className="text-sm leading-7 text-steel">No major new supporting or risk signal was identified in the latest refresh.</p>
            ) : null}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Next enrichment focus</p>
          <div className="mt-4 space-y-3">
            {summary.nextEnrichmentRecommendations.map((item) => (
              <p key={item} className="text-sm leading-7 text-ink">{item}</p>
            ))}
            {summary.removedOrStaleEvidence.length ? (
              <p className="pt-2 text-sm leading-7 text-steel">Removed or stale support: {summary.removedOrStaleEvidence.join(", ")}</p>
            ) : null}
            {summary.changedSourceCoverage.length ? (
              <div className="pt-2 space-y-2">
                {summary.changedSourceCoverage.map((item) => (
                  <p key={item} className="text-sm leading-7 text-steel">{item}</p>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
