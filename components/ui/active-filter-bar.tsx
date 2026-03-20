import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type ActiveFilterBarProps = {
  title: string;
  chips: string[];
  clearHref: string;
};

export function ActiveFilterBar({ title, chips, clearHref }: ActiveFilterBarProps) {
  if (!chips.length) return null;

  return (
    <Card className="bg-white/94">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Active context</p>
          <p className="mt-2 text-lg font-semibold text-ink">{title}</p>
        </div>
        <a href={clearHref} className="text-sm font-semibold text-operator underline-offset-4 hover:underline">
          Clear
        </a>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Badge key={chip} tone="operator">
            {chip}
          </Badge>
        ))}
      </div>
    </Card>
  );
}
