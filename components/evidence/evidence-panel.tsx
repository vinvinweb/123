import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { EvidenceItem } from "@/lib/types";

type EvidencePanelProps = {
  items: EvidenceItem[];
  eyebrow?: string;
  title?: string;
  description?: string;
};

export function EvidencePanel({
  items,
  eyebrow = "Evidence chain",
  title = "Traceable source support",
  description = "Every displayed conclusion should be read with the supporting source, evidence grade, and confidence signal."
}: EvidencePanelProps) {
  return (
    <Card className="bg-panel/70">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-2 text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone="neutral">{items.length} items</Badge>
      </div>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl border border-ink/8 bg-white px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{item.sourceName}</p>
                <p className="text-sm text-steel">
                  {item.sourceType} · {formatDate(item.date)}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={item.grade === "A" ? "positive" : item.grade === "D" ? "warning" : "neutral"}>
                  Grade {item.grade}
                </Badge>
                <Badge tone="neutral">Confidence {item.confidence}</Badge>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-steel">{item.summary}</p>
            <a href={item.url} className="mt-3 inline-block text-sm font-semibold text-operator underline-offset-4 hover:underline">
              Review source link
            </a>
          </div>
        ))}
      </div>
    </Card>
  );
}
