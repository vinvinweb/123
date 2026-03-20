import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ExternalDistributorCandidate } from "@/lib/types";

export function ExternalDistributorCandidateCard({ candidate }: { candidate: ExternalDistributorCandidate }) {
  return (
    <Card className="flex h-full flex-col justify-between bg-white/94">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{candidate.countryName}</p>
            <h3 className="mt-3 text-[1.7rem] font-semibold tracking-[-0.03em] text-ink">{candidate.name}</h3>
            {candidate.canonicalCompany ? (
              <p className="mt-2 text-sm text-steel">
                Canonical: {candidate.canonicalCompany.canonicalCompanyName} · {candidate.canonicalCompany.canonicalMatchConfidence}
              </p>
            ) : null}
          </div>
          <Badge tone="operator">public web</Badge>
        </div>
        <p className="mt-4 text-sm leading-7 text-steel">{candidate.summary}</p>
        <div className="mt-6 grid gap-4 text-sm leading-7 text-steel">
          <p><span className="font-semibold text-ink">Evidence:</span> {candidate.evidence.length} public sources</p>
          <p><span className="font-semibold text-ink">Aliases:</span> {candidate.canonicalCompany?.aliases.length ?? 0}</p>
          <p><span className="font-semibold text-ink">Top source:</span> {candidate.evidence[0]?.sourceName ?? "Not available"}</p>
          <p><span className="font-semibold text-ink">Boundary:</span> Candidate from public web signals, not yet a structured internal distributor record.</p>
        </div>
      </div>
      <div className="mt-8 flex items-end justify-between gap-4">
        <a href={candidate.evidence[0]?.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-operator underline-offset-4 hover:underline">
          Review source
        </a>
        {candidate.matchedDistributorSlug ? (
          <LinkButton href={`/distributors/${candidate.matchedDistributorSlug}`} variant="secondary">
            Open matched detail
          </LinkButton>
        ) : null}
      </div>
    </Card>
  );
}
