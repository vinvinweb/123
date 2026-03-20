import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CandidateCoverageSummary } from "@/lib/types";

type CandidateCoverageCardProps = {
  title: string;
  description: string;
  coverage: CandidateCoverageSummary;
  compact?: boolean;
};

function toneForCoverage(status: CandidateCoverageSummary["coverageStatus"]) {
  if (status === "strong") return "positive" as const;
  if (status === "moderate") return "operator" as const;
  if (status === "limited") return "warning" as const;
  return "warning" as const;
}

export function CandidateCoverageCard({ title, description, coverage, compact = false }: CandidateCoverageCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Candidate coverage</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={toneForCoverage(coverage.coverageStatus)}>{coverage.coverageStatus}</Badge>
          <Badge tone="neutral">{coverage.targetRangeLabel}</Badge>
        </div>
      </div>

      <div className={`mt-6 grid gap-4 ${compact ? "md:grid-cols-3" : "md:grid-cols-6"}`}>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Raw leads found</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{coverage.rawLeadsFound}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Canonical entities</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{coverage.canonicalEntities}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Evidence-enriched</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{coverage.evidenceEnrichedCandidates}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Relevant retained</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{coverage.relevantCandidatesRetained}</p>
        </div>
        {!compact ? (
          <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
            <p className="text-sm text-steel">Scored candidates</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{coverage.scoredCandidates}</p>
          </div>
        ) : null}
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/80 p-5">
          <p className="text-sm text-steel">Viable candidates</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{coverage.viableCandidates}</p>
        </div>
      </div>

      <div className="mt-5 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-sm leading-7 text-ink">{coverage.summary}</p>
        <div className="mt-4 space-y-3">
          {coverage.notes.map((note) => (
            <p key={note} className="text-sm leading-7 text-steel">{note}</p>
          ))}
        </div>
      </div>
    </Card>
  );
}
