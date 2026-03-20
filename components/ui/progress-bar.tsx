type ProgressBarProps = {
  label: string;
  value: number;
  max?: number;
};

export function ProgressBar({ label, value, max = 100 }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-steel">
        <span>{label}</span>
        <span className="font-semibold text-ink">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-ink/10">
        <div className="h-2 rounded-full bg-gradient-to-r from-accent to-operator" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

