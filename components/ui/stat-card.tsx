import { Card } from "@/components/ui/card";
import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  icon?: ReactNode;
};

export function StatCard({ label, value, detail, icon }: StatCardProps) {
  return (
    <Card className="bg-white/98">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{label}</p>
          <p className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-ink">{value}</p>
          <p className="mt-3 text-sm leading-7 text-steel">{detail}</p>
        </div>
        {icon ? <div className="rounded-2xl bg-panel p-3 text-ink">{icon}</div> : null}
      </div>
    </Card>
  );
}
