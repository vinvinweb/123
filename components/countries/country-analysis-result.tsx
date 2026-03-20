"use client";

import Link from "next/link";
import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScoreBreakdown } from "@/components/scoring/score-breakdown";
import type { CountryAnalysisMutationResult } from "@/lib/types";

export function CountryAnalysisResult({ result }: { result: CountryAnalysisMutationResult }) {
  const { t } = useLanguage();
  const { analysis, reusedExisting, persisted, mockMode } = result;
  const canOpenStandaloneViews = reusedExisting || persisted;

  return (
    <div className="space-y-6">
      <Card className="bg-white/96">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("common.countryResult")}</p>
            <h3 className="mt-2 text-3xl font-semibold text-ink">{analysis.name}</h3>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{analysis.executiveSummary}</p>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{t("common.initialIntakeDetail")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone={reusedExisting ? "positive" : "neutral"}>{reusedExisting ? t("common.savedRecord") : t("common.intakeOnly")}</Badge>
            <Badge tone={mockMode ? "warning" : "execution"}>{mockMode ? t("common.mockFallback") : t("common.dbBacked")}</Badge>
            <Badge tone={persisted ? "positive" : "warning"}>{persisted ? t("common.savedOrDemo") : t("common.notPersisted")}</Badge>
            <Badge tone="warning">{t("common.notVerified")}</Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl bg-panel p-5">
            <p className="text-sm text-steel">{t("common.score")}</p>
            <p className="mt-2 text-4xl font-semibold text-ink">{analysis.overallScore}</p>
          </div>
          <div className="rounded-3xl bg-panel p-5">
            <p className="text-sm text-steel">Market-entry tier</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{analysis.priorityTier}</p>
          </div>
          <div className="rounded-3xl bg-panel p-5">
            <p className="text-sm text-steel">{t("common.entryMode")}</p>
            <p className="mt-2 text-lg font-semibold text-ink">{analysis.recommendedEntryMode}</p>
          </div>
          <div className="rounded-3xl bg-panel p-5">
            <p className="text-sm text-steel">{t("common.leadMotion")}</p>
            <p className="mt-2 text-lg font-semibold text-ink">{analysis.leadMotion}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {canOpenStandaloneViews ? (
            <>
              <Link href={`/countries/${analysis.slug}`} className="interactive-press inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
                {t("common.openCountry")}
              </Link>
              <Link href={`/reports?type=country&id=${analysis.slug}`} className="interactive-press inline-flex rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink">
                {t("common.exportView")}
              </Link>
            </>
          ) : (
            <p className="text-sm leading-7 text-steel">{t("common.previewState")} {t("common.localOnly")}.</p>
          )}
        </div>
      </Card>

      <ScoreBreakdown title="Country scoring rubric" items={analysis.scoreBreakdown} />
    </div>
  );
}
