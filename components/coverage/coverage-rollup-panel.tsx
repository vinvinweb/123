import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CandidateCoverageSummary } from "@/lib/types";

type CoverageRollupItem = {
  slug: string;
  name: string;
  type: "country" | "distributor";
  coverage: CandidateCoverageSummary;
};

type CoverageRollupPanelProps = {
  title: string;
  description: string;
  strongest: CoverageRollupItem[];
  weakest: CoverageRollupItem[];
};

function toneForCoverage(status: CandidateCoverageSummary["coverageStatus"]) {
  if (status === "strong") return "positive" as const;
  if (status === "moderate") return "operator" as const;
  return "warning" as const;
}

export function CoverageRollupPanel({ title, description, strongest, weakest }: CoverageRollupPanelProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Candidate pool visibility</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Best current coverage</p>
          <div className="mt-4 space-y-3">
            {strongest.map((item) => (
              <Link
                key={`${item.type}-${item.slug}`}
                href={item.type === "country" ? `/countries/${item.slug}` : `/distributors/${item.slug}`}
                className="interactive-press block rounded-3xl border border-ink/10 bg-white px-4 py-4 hover:border-black/[0.08]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.coverage.viableCandidates} viable candidates · {item.coverage.evidenceEnrichedCandidates} enriched</p>
                  </div>
                  <Badge tone={toneForCoverage(item.coverage.coverageStatus)}>{item.coverage.coverageStatus}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-ink/10 bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Coverage still too narrow</p>
          <div className="mt-4 space-y-3">
            {weakest.map((item) => (
              <Link
                key={`${item.type}-${item.slug}`}
                href={item.type === "country" ? `/countries/${item.slug}` : `/distributors/${item.slug}`}
                className="interactive-press block rounded-3xl border border-ink/10 bg-white px-4 py-4 hover:border-black/[0.08]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-steel">{item.coverage.rawLeadsFound} raw leads · {item.coverage.viableCandidates} viable candidates</p>
                  </div>
                  <Badge tone="warning">{item.coverage.coverageStatus}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
