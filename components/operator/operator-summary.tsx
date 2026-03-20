"use client";

import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CountryAnalysis, Distributor } from "@/lib/types";

type OperatorSummaryProps = {
  countries: CountryAnalysis[];
  distributors: Distributor[];
};

export function OperatorSummary({ countries, distributors }: OperatorSummaryProps) {
  const { t } = useLanguage();
  const currentFocusDistributors = distributors.filter((item) => item.score.tier.startsWith("A")).length;
  const replacementWindows = distributors.filter((item) => item.replacementWindowFlag).length;

  return (
    <Card className="overflow-hidden bg-[#0f1826] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.10),transparent_34%)]" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/55">{t("common.operatorView")}</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Portfolio decision view</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/72">
            A quieter executive summary of current market-entry focus, replacement signals, partner strength, and areas that still need operator judgment.
          </p>
        </div>
        <Badge tone="operator">{t("common.operatorView")}</Badge>
      </div>
      <div className="relative mt-10 grid gap-4 lg:grid-cols-4">
        <div className="rounded-[28px] border border-white/8 bg-white/[0.06] p-6">
          <p className="text-sm text-white/58">Current focus markets</p>
          <p className="mt-3 text-5xl font-semibold tracking-[-0.05em]">{countries.filter((item) => item.priorityTier === "Tier 1").length}</p>
        </div>
        <div className="rounded-[28px] border border-white/8 bg-white/[0.06] p-6">
          <p className="text-sm text-white/58">Current distributor focus</p>
          <p className="mt-3 text-5xl font-semibold tracking-[-0.05em]">{currentFocusDistributors}</p>
        </div>
        <div className="rounded-[28px] border border-white/8 bg-white/[0.06] p-6">
          <p className="text-sm text-white/58">Replacement windows</p>
          <p className="mt-3 text-5xl font-semibold tracking-[-0.05em]">{replacementWindows}</p>
        </div>
        <div className="rounded-[28px] border border-white/8 bg-white/[0.06] p-6">
          <p className="text-sm text-white/58">Markets in view</p>
          <p className="mt-3 text-5xl font-semibold tracking-[-0.05em]">{countries.length}</p>
        </div>
      </div>
    </Card>
  );
}
