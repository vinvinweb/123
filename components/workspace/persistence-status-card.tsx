import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { describePersistenceStatus } from "@/lib/product-state";
import type { PersistenceStatusSummary } from "@/lib/types";

export function PersistenceStatusCard({ status }: { status: PersistenceStatusSummary }) {
  const descriptors = describePersistenceStatus(status);

  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Persistence and fallback state</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">Current workspace continuity</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{status.summary}</p>
        </div>
        <Badge tone={status.databaseAvailable ? "positive" : "warning"}>
          {status.databaseAvailable ? "database available" : "fallback mode"}
        </Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {descriptors.map((descriptor) => (
          <div key={descriptor.label} className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-steel">{descriptor.label}</p>
              <Badge tone={descriptor.tone === "stable" ? "positive" : descriptor.tone === "degraded" ? "warning" : "neutral"}>
                {descriptor.tone === "stable" ? "durable" : descriptor.tone === "degraded" ? "degraded" : "local"}
              </Badge>
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">{descriptor.value}</p>
            <p className="mt-2 text-xs leading-6 text-steel">{descriptor.note}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
