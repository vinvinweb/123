"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CountryAnalysisResult } from "@/components/countries/country-analysis-result";
import type { ApiErrorResponse, ApiSuccessResponse, CountryAnalysis, CountryAnalysisMutationResult } from "@/lib/types";

type CountryAnalysisWorkspaceProps = {
  countries: CountryAnalysis[];
  initialResult?: CountryAnalysisMutationResult;
  compact?: boolean;
};

export function CountryAnalysisWorkspace({
  countries,
  initialResult,
  compact = false
}: CountryAnalysisWorkspaceProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [countryName, setCountryName] = useState("");
  const [productFocus, setProductFocus] = useState("Cardiovascular OCT");
  const [marketObjective, setMarketObjective] = useState("Identify a clinically credible distributor entry path.");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CountryAnalysisMutationResult | undefined>(initialResult);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/country-analysis", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            countryName,
            productFocus,
            marketObjective
          })
        });

        const payload = (await response.json()) as ApiSuccessResponse<CountryAnalysisMutationResult> | ApiErrorResponse;
        if (!response.ok || !payload.ok) {
          setError(payload.ok ? t("common.noSelection") : payload.error.message);
          return;
        }

        setResult(payload.data);
        router.refresh();
      } catch {
        setError(t("common.noSelection"));
      }
    });
  };

  const applySavedCountry = (country: CountryAnalysis) => {
    setCountryName(country.name);
    setProductFocus(country.productFocus);
    setMarketObjective(country.marketObjective);
    setResult({
      analysis: country,
      reusedExisting: true,
      persisted: false,
      mockMode: true
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/94">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge tone="execution">{t("common.intakeOnly")}</Badge>
            <h2 className="mt-4 text-3xl font-semibold text-ink">
              {compact ? t("common.runAnalysis") : t("countries.title")}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
              {t("countries.description")}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-steel">{t("common.initialIntakeDetail")}</p>
          </div>
        </div>

        <form className="mt-6 grid gap-4 lg:grid-cols-3" onSubmit={submit}>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("common.countryName")}</span>
            <input
              value={countryName}
              onChange={(event) => setCountryName(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder="Brazil"
              required
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("common.productFocus")}</span>
            <input
              value={productFocus}
              onChange={(event) => setProductFocus(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder="Cardiovascular OCT"
              required
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("common.marketObjective")}</span>
            <input
              value={marketObjective}
              onChange={(event) => setMarketObjective(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder="Find a clinically credible distributor path"
              required
            />
          </label>
          <div className="lg:col-span-3 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? t("common.analyzing") : t("common.runAnalysis")}
            </Button>
            {error ? <p className="text-sm text-signal">{error}</p> : null}
            <Badge tone="warning">{t("common.notVerified")}</Badge>
            <Badge tone="neutral">{t("common.savedOrDemo")}</Badge>
          </div>
        </form>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("common.savedCountries")}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {countries.map((country) => (
              <button
                key={country.id}
                type="button"
                onClick={() => applySavedCountry(country)}
                className="interactive-press rounded-full border border-black/[0.06] bg-panel/85 px-4 py-2.5 text-sm font-semibold text-ink hover:border-black/[0.12] hover:bg-white"
              >
                {country.name}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {result ? (
        <CountryAnalysisResult result={result} />
      ) : (
        <EmptyState title={t("common.noAnalysisYet")} description={t("common.noAnalysisYetDescription")} eyebrow={t("common.intakeOnly")} />
      )}
    </div>
  );
}
