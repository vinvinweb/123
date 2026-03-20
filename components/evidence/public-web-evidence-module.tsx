"use client";

import { useState, useTransition } from "react";
import { RefreshChangeCard } from "@/components/evidence/refresh-change-card";
import { EvidenceRefreshMetadata } from "@/components/evidence/evidence-refresh-metadata";
import { EvidenceSummaryCard } from "@/components/evidence/evidence-summary-card";
import { EvidenceSupportMap } from "@/components/evidence/evidence-support-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FutureDataModule } from "@/components/ui/future-data-module";
import { mapEvidenceSupport, normalizePublicWebSourceType, summarizePublicWebEvidence, type EvidenceSupportRow } from "@/lib/evidence-insights";
import { formatDate } from "@/lib/utils";
import type { ApiErrorResponse, ApiSuccessResponse, ExternalEvidenceResult } from "@/lib/types";

type PublicWebEvidenceModuleProps = {
  entityType: "country" | "distributor";
  slug: string;
  initial: ExternalEvidenceResult;
  summaryTitle: string;
  summarySubtitle: string;
  supportTitle: string;
  supportRows: EvidenceSupportRow[];
};

export function PublicWebEvidenceModule({
  entityType,
  slug,
  initial,
  summaryTitle,
  summarySubtitle,
  supportTitle,
  supportRows
}: PublicWebEvidenceModuleProps) {
  const [result, setResult] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const refreshEvidence = () => {
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/external-evidence", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ entityType, slug })
        });

        const payload = (await response.json()) as ApiSuccessResponse<ExternalEvidenceResult> | ApiErrorResponse;
        if (!response.ok || !payload.ok) {
          setError(payload.ok ? "Public web evidence refresh is temporarily unavailable." : payload.error.message);
          return;
        }

        setResult(payload.data);
      } catch {
        setError("Public web evidence refresh is temporarily unavailable.");
      }
    });
  };

  if (!result.configured && !result.items.length) {
    return (
        <FutureDataModule
        title="公共网页证据"
        description={result.message}
        stateLabel="awaiting external data connection"
      />
    );
  }

  if (!result.items.length && result.state === "idle") {
    return (
      <div className="space-y-6">
        <EvidenceRefreshMetadata
          title="Public web evidence refresh"
          lastRefreshedAt={result.lastRefreshedAt}
          totalItems={0}
          sourceTypes={[]}
        />
        <Card className="bg-white/94">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Public web evidence</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">First public web evidence retrieval</h3>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{result.message}</p>
            </div>
            <Badge tone="warning">not yet refreshed</Badge>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={refreshEvidence} disabled={isPending}>
              {isPending ? "Refreshing public web evidence..." : "Retrieve public web evidence"}
            </Button>
            {error ? <p className="text-sm text-signal">{error}</p> : null}
          </div>
        </Card>
      </div>
    );
  }

  const summary = summarizePublicWebEvidence(result.items, entityType);
  const support = mapEvidenceSupport(supportRows, result.items);
  const grouped = summary.sourceTypes.map((type) => ({
    type,
    items: result.items.filter((item) => normalizePublicWebSourceType(item.sourceType) === type)
  }));

  return (
    <div className="space-y-6">
      <EvidenceRefreshMetadata
        title="Public web evidence refresh"
        lastRefreshedAt={result.lastRefreshedAt}
        totalItems={result.items.length}
        sourceTypes={summary.sourceTypes}
      />

      <EvidenceSummaryCard
        title={summaryTitle}
        subtitle={summarySubtitle}
        topSignals={summary.topSignals}
        sourceTypes={summary.sourceTypes}
        opportunities={summary.opportunities}
        risks={summary.risks}
        sparse={summary.sparse}
        confidence={summary.averageConfidence}
      />

      <EvidenceSupportMap title={supportTitle} items={support} />

      {result.changeSummary ? (
        <RefreshChangeCard
          title="Latest refresh delta"
          description="This section compares the latest refresh with the prior saved evidence state and summarizes what changed, how support moved, and what should be enriched next."
          summary={result.changeSummary}
        />
      ) : null}

      <Card className="bg-white/96">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Public web evidence</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">Public web evidence support</h3>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{result.message}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="operator">public web</Badge>
            <Badge tone="neutral">{result.items.length} items</Badge>
            {result.updatedAt ? <Badge tone="neutral">Updated {formatDate(result.updatedAt)}</Badge> : null}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={refreshEvidence} disabled={isPending}>
            {isPending ? "Refreshing public web evidence..." : "Refresh public web evidence"}
          </Button>
          {error ? <p className="text-sm text-signal">{error}</p> : <p className="text-sm text-steel">Refresh updates public web support, source-family coverage, and change detection.</p>}
        </div>
        <div className="mt-6 space-y-6">
          {grouped.map((group) => (
            <div key={group.type} className="rounded-[28px] border border-ink/10 bg-panel/70 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-steel">{group.type}</p>
                <Badge tone="neutral">{group.items.length} items</Badge>
              </div>
              <div className="mt-4 space-y-4">
                {group.items.map((item) => (
                  <div key={item.id} className="rounded-3xl border border-ink/10 bg-white px-5 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">{item.sourceName}</p>
                        <p className="text-sm text-steel">
                          {item.sourceType} · {formatDate(item.date)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Badge tone={item.grade === "B" ? "positive" : "neutral"}>Grade {item.grade}</Badge>
                        <Badge tone="neutral">Confidence {item.confidence}</Badge>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-steel">{item.summary}</p>
                    <a href={item.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-operator underline-offset-4 hover:underline">
                      Open public source
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
