import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type OfficialValidationSummaryCardProps = {
  strongOfficialSupport: number;
  partialOfficialSupport: number;
  weakOfficialSupport: number;
  noMeaningfulOfficialValidation: number;
};

export function OfficialValidationSummaryCard({
  strongOfficialSupport,
  partialOfficialSupport,
  weakOfficialSupport,
  noMeaningfulOfficialValidation
}: OfficialValidationSummaryCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Official validation view</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">Registry-backed access readiness</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            This view separates commercially relevant candidates from those that currently show stronger or weaker official validation for import, registration, or authorization readiness.
          </p>
        </div>
        <Badge tone="operator">{strongOfficialSupport + partialOfficialSupport + weakOfficialSupport + noMeaningfulOfficialValidation} candidates</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Strong official support</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{strongOfficialSupport}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Partial official support</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{partialOfficialSupport}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Weak official support</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{weakOfficialSupport}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Need registry-backed enrichment</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{noMeaningfulOfficialValidation}</p>
        </div>
      </div>
    </Card>
  );
}
