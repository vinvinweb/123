import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { getEvidenceFreshness } from "@/lib/evidence-insights";

type EvidenceRefreshMetadataProps = {
  title: string;
  lastRefreshedAt?: string;
  totalItems: number;
  sourceTypes: string[];
};

export function EvidenceRefreshMetadata({
  title,
  lastRefreshedAt,
  totalItems,
  sourceTypes
}: EvidenceRefreshMetadataProps) {
  const freshness = getEvidenceFreshness(lastRefreshedAt);

  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Refresh metadata</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
        </div>
        <Badge tone={freshness === "fresh" ? "positive" : freshness === "not yet refreshed" ? "warning" : "neutral"}>
          {freshness}
        </Badge>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-sm text-steel">Last refreshed at</p>
          <p className="mt-2 text-base font-semibold text-ink">
            {lastRefreshedAt ? formatDate(lastRefreshedAt) : "Not yet refreshed"}
          </p>
        </div>
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-sm text-steel">Public web evidence items</p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">{totalItems}</p>
        </div>
        <div className="rounded-3xl bg-panel p-5 md:col-span-2">
          <p className="text-sm text-steel">Source types found</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sourceTypes.length ? (
              sourceTypes.map((item) => (
                <Badge key={item} tone="neutral">
                  {item}
                </Badge>
              ))
            ) : (
              <Badge tone="warning">No public web source types yet</Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
