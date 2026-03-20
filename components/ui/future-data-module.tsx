import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type FutureDataModuleProps = {
  title: string;
  description: string;
  stateLabel: string;
};

export function FutureDataModule({ title, description, stateLabel }: FutureDataModuleProps) {
  return (
    <Card className="bg-white/94">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Future data module</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone="warning">{stateLabel}</Badge>
      </div>
    </Card>
  );
}
