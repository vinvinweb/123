"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { GptQueryPanel } from "@/components/search/gpt-query-panel";
import type { ApiErrorResponse, ApiSuccessResponse, CountryAnalysis, Distributor, GptQuery, QueryMode } from "@/lib/types";

type Props = {
  countries: CountryAnalysis[];
  distributors: Distributor[];
  history: GptQuery[];
  internetEnabled: boolean;
  initialMode?: QueryMode;
  initialPrompt?: string;
  initialCountrySlug?: string;
  initialDistributorSlug?: string;
};

export function GptSearchWorkspace({
  countries,
  distributors,
  history,
  internetEnabled,
  initialMode = "ACTION",
  initialPrompt = "What is the strongest first move for Brazil?",
  initialCountrySlug,
  initialDistributorSlug
}: Props) {
  const { t } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<QueryMode>(initialMode);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [countrySlug, setCountrySlug] = useState(initialCountrySlug ?? countries[0]?.slug ?? "");
  const [distributorSlug, setDistributorSlug] = useState(initialDistributorSlug ?? distributors[0]?.slug ?? "");
  const [current, setCurrent] = useState<GptQuery | undefined>(history[0]);
  const [recent, setRecent] = useState<GptQuery[]>(history);
  const [error, setError] = useState<string | null>(null);
  const modes: Array<{ value: QueryMode; label: string; detail: string }> = [
    { value: "GENERAL", label: t("gpt.general"), detail: "Open strategic questions without a fixed account context." },
    { value: "CONTEXT", label: t("gpt.context"), detail: "Anchor the prompt around a country or distributor record." },
    { value: "ACTION", label: t("gpt.action"), detail: "Push toward an immediate next-step recommendation." }
  ];

  const distributorOptions = useMemo(() => {
    if (!countrySlug) return distributors;
    return distributors.filter((item) => item.countrySlug === countrySlug);
  }, [countrySlug, distributors]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const selectedCountry = countries.find((item) => item.slug === countrySlug);
    const selectedDistributor = distributors.find((item) => item.slug === distributorSlug);

    startTransition(async () => {
      try {
        const response = await fetch("/api/gpt-query", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode,
            prompt,
            context: {
              country: selectedCountry?.name,
              distributor: selectedDistributor?.name
            }
          })
        });

        const payload = (await response.json()) as ApiSuccessResponse<GptQuery> | ApiErrorResponse;
        if (!response.ok || !payload.ok) {
          setError(payload.ok ? t("gpt.noResult") : payload.error.message);
          return;
        }

        setCurrent(payload.data);
        setRecent((previous) => [payload.data, ...previous.filter((item) => item.id !== payload.data.id)].slice(0, 8));
      } catch {
        setError(t("gpt.noResult"));
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card className="bg-[#101925] text-white">
        <Badge tone="operator">AI search workspace</Badge>
        <h1 className="mt-4 text-5xl font-semibold">GPT strategic search console</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-white/82">
          Use the three search modes to move from broad strategic questions into context-aware and action-oriented guidance.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Badge tone={internetEnabled ? "positive" : "warning"}>{internetEnabled ? t("gpt.live") : t("gpt.mock")}</Badge>
          <Badge tone="neutral">{mode === "GENERAL" ? t("gpt.general") : mode === "CONTEXT" ? t("gpt.context") : t("gpt.action")}</Badge>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/72">{internetEnabled ? t("gpt.liveDetail") : t("gpt.mockDetail")}</p>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {modes.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setMode(item.value)}
              className={`rounded-3xl border px-5 py-5 text-left transition ${
                mode === item.value ? "border-white/30 bg-white/12" : "border-white/10 bg-white/5"
              }`}
            >
              <p className="text-lg font-semibold">{item.label}</p>
              <p className="mt-2 text-sm text-white/72">{item.detail}</p>
            </button>
          ))}
        </div>
      </Card>

      <Card className="bg-white/94">
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submit}>
          <label className="space-y-2 lg:col-span-2">
            <span className="text-sm font-semibold text-ink">{t("gpt.prompt")}</span>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              className="min-h-36 w-full rounded-3xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder={t("gpt.promptPlaceholder")}
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("gpt.countryContext")}</span>
            <select
              value={countrySlug}
              onChange={(event) => setCountrySlug(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
            >
              <option value="">{t("common.noSelection")}</option>
              {countries.map((country) => (
                <option key={country.id} value={country.slug}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("gpt.distributorContext")}</span>
            <select
              value={distributorSlug}
              onChange={(event) => setDistributorSlug(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
            >
              <option value="">{t("common.noSelection")}</option>
              {distributorOptions.map((distributor) => (
                <option key={distributor.id} value={distributor.slug}>
                  {distributor.name}
                </option>
              ))}
            </select>
          </label>
          <div className="lg:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? t("gpt.running") : t("gpt.run")}
            </Button>
            <Badge tone="operator">{mode}</Badge>
            {error ? <p className="text-sm text-signal">{error}</p> : null}
          </div>
        </form>
        <div className="mt-5 flex flex-wrap gap-2">
          {countrySlug ? <Badge tone="execution">{t("gpt.countryContext")}: {countries.find((item) => item.slug === countrySlug)?.name}</Badge> : null}
          {distributorSlug ? <Badge tone="neutral">{t("gpt.distributorContext")}: {distributors.find((item) => item.slug === distributorSlug)?.name}</Badge> : null}
        </div>
      </Card>

      {current ? <GptQueryPanel query={current} /> : <EmptyState title={t("gpt.noResult")} description={t("gpt.noResultDescription")} eyebrow={internetEnabled ? t("gpt.live") : t("gpt.mock")} />}

      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("gpt.history")}</p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{t("gpt.historyDescription")}</p>
        {recent.length ? (
          <div className="mt-6 space-y-4">
            {recent.map((item) => (
              <div key={item.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{item.prompt}</p>
                  <Badge tone="neutral">{item.mode}</Badge>
                </div>
                <p className="mt-3 text-sm text-steel">{item.answer.executiveSummary}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState title={t("gpt.noResult")} description={t("gpt.noResultDescription")} eyebrow={internetEnabled ? t("gpt.live") : t("gpt.mock")} />
          </div>
        )}
      </Card>
    </div>
  );
}
