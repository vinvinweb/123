import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";

type ScoreBreakdownProps = {
  title: string;
  items: Record<string, number>;
};

export function ScoreBreakdown({ title, items }: ScoreBreakdownProps) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{title}</p>
      <div className="mt-5 space-y-4">
        {Object.entries(items).map(([label, value]) => (
          <ProgressBar
            key={label}
            label={label.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase())}
            value={value}
          />
        ))}
      </div>
    </Card>
  );
}

