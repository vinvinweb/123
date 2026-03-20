import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { EvidenceSupportStatus } from "@/lib/evidence-insights";

type SupportItem = {
  label: string;
  detail: string;
  status: EvidenceSupportStatus;
};

type EvidenceSupportMapProps = {
  title: string;
  items: SupportItem[];
};

function toneForStatus(status: EvidenceSupportStatus) {
  if (status === "supported_by_public_web") return "positive" as const;
  if (status === "weakly_supported") return "warning" as const;
  return "neutral" as const;
}

function labelForStatus(status: EvidenceSupportStatus) {
  if (status === "supported_by_public_web") return "supported by public web evidence";
  if (status === "weakly_supported") return "weakly supported";
  return "locally rule-based only";
}

export function EvidenceSupportMap({ title, items }: EvidenceSupportMapProps) {
  return (
    <Card className="bg-white/96">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Evidence support view</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-semibold text-ink">{item.label}</p>
              <Badge tone={toneForStatus(item.status)}>{labelForStatus(item.status)}</Badge>
            </div>
            <p className="mt-3 text-sm leading-7 text-steel">{item.detail}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
