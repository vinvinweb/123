import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type EvidenceSummaryCardProps = {
  title: string;
  subtitle: string;
  topSignals: string[];
  sourceTypes: string[];
  opportunities: string[];
  risks: string[];
  sparse: boolean;
  confidence: number;
};

export function EvidenceSummaryCard({
  title,
  subtitle,
  topSignals,
  sourceTypes,
  opportunities,
  risks,
  sparse,
  confidence
}: EvidenceSummaryCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Public web evidence summary</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="operator">Confidence {confidence}</Badge>
          {sparse ? <Badge tone="warning">Evidence still sparse</Badge> : <Badge tone="positive">Usable public signal set</Badge>}
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Top public web signals</p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-ink">
            {topSignals.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Major source types</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {sourceTypes.map((item) => (
              <Badge key={item} tone="neutral">
                {item}
              </Badge>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Possible opportunities</p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-ink">
            {opportunities.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Possible risks</p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-ink">
            {risks.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
