"use client";

import { useState, useTransition, type FormEvent } from "react";
import { CandidateCoverageCard } from "@/components/coverage/candidate-coverage-card";
import { DiscoveryIterationCard } from "@/components/coverage/discovery-iteration-card";
import { SourceCoverageCard } from "@/components/coverage/source-coverage-card";
import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FutureDataModule } from "@/components/ui/future-data-module";
import { DistributorCard } from "@/components/distributors/distributor-card";
import { ExternalDistributorCandidateCard } from "@/components/distributors/external-distributor-candidate-card";
import type { ApiErrorResponse, ApiSuccessResponse, CountryAnalysis, DistributorSearchResult } from "@/lib/types";

type Props = {
  countries: CountryAnalysis[];
  initialResults: DistributorSearchResult;
  initialCountry?: string;
  initialQuery?: string;
  initialProductFocus?: string;
  initialSearchMode?: "local" | "external";
};

export function DistributorSearchWorkspace({
  countries,
  initialResults,
  initialCountry = "",
  initialQuery = "",
  initialProductFocus = "",
  initialSearchMode = "local"
}: Props) {
  const { t } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [countrySlug, setCountrySlug] = useState(initialCountry);
  const [productFocus, setProductFocus] = useState(initialProductFocus);
  const [searchMode, setSearchMode] = useState<"local" | "external">(initialSearchMode);
  const [results, setResults] = useState<DistributorSearchResult>(initialResults);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const params = new URLSearchParams();
        if (query) params.set("query", query);
        if (countrySlug) params.set("countrySlug", countrySlug);
        if (productFocus) params.set("productFocus", productFocus);
        params.set("searchMode", searchMode);

        const response = await fetch(`/api/distributor-search?${params.toString()}`);
        const payload = (await response.json()) as ApiSuccessResponse<DistributorSearchResult> | ApiErrorResponse;

        if (!response.ok || !payload.ok) {
          setError(payload.ok ? t("common.noDistributors") : payload.error.message);
          return;
        }

        setResults(payload.data);
      } catch {
        setError(t("common.noDistributors"));
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/94">
        <Badge tone="execution">{t("common.distributorSearch")}</Badge>
        <h2 className="mt-4 text-3xl font-semibold text-ink">{t("distributors.title")}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
          {t("distributors.description")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="warning">{t("common.seeded")}</Badge>
          <Badge tone="neutral">{t("common.localDemoOnly")}</Badge>
          <Badge tone={searchMode === "external" ? "operator" : "execution"}>
            {searchMode === "external" ? "公共网页证据模式" : "本地记录模式"}
          </Badge>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
          {searchMode === "external"
            ? "外部模式会调用公共网页搜索，返回带来源链接的候选证据；没有配置 OPENAI_API_KEY 时会明确提示缺少外部连接。"
            : t("common.localSearchOnly")}
        </p>
        <div className="mt-5 inline-flex rounded-full border border-black/[0.06] bg-panel p-1">
          <button
            type="button"
            onClick={() => setSearchMode("local")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${searchMode === "local" ? "bg-white text-ink shadow-sm" : "text-steel"}`}
          >
            本地记录
          </button>
          <button
            type="button"
            onClick={() => setSearchMode("external")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${searchMode === "external" ? "bg-white text-ink shadow-sm" : "text-steel"}`}
          >
            公共网页证据
          </button>
        </div>

        <form className="mt-6 grid gap-4 lg:grid-cols-4" onSubmit={submit}>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("common.country")}</span>
            <select
              value={countrySlug}
              onChange={(event) => setCountrySlug(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
            >
              <option value="">{t("common.allSeededMarkets")}</option>
              {countries.map((country) => (
                <option key={country.id} value={country.slug}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">{t("common.productFocus")}</span>
            <input
              value={productFocus}
              onChange={(event) => setProductFocus(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder="Cardiovascular OCT"
            />
          </label>
          <label className="space-y-2 lg:col-span-2">
            <span className="text-sm font-semibold text-ink">{t("common.searchClue")}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-sm text-ink outline-none"
              placeholder="cath lab, OCT, imaging, premium cardiology"
            />
          </label>
          <div className="lg:col-span-4 flex items-center gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? t("common.searching") : t("common.searchDistributors")}
            </Button>
            <p className="text-sm text-steel">{results.total} {t("common.resultsCount")}</p>
            {error ? <p className="text-sm text-signal">{error}</p> : null}
          </div>
        </form>
      </Card>

      {results.coverage ? (
        <CandidateCoverageCard
          title={searchMode === "external" ? "公共网页候选覆盖" : "当前分销商候选覆盖"}
          description={
            searchMode === "external"
              ? "外部模式会先形成 raw leads 和证据富集候选，但在正式评分和去重前，不应被视为完整市场覆盖。"
              : "当前覆盖展示的是这次检索条件下的 retained 候选池。若 viable candidates 仍低于目标区间，说明国家覆盖仍不足以支撑稳健决策。"
          }
          coverage={results.coverage}
          compact
        />
      ) : null}

      {results.discoveryIteration ? (
        <DiscoveryIterationCard
          title={searchMode === "external" ? "公共网页发现迭代" : "当前国家发现迭代"}
          description={
            searchMode === "external"
              ? "这里展示外部公共网页发现目前完成到哪一步，以及为什么当前线索还不足以直接形成完整 distributor universe。"
              : "这里展示当前检索条件下，系统已经完成了哪些候选保留、富集和评分步骤，以及为什么覆盖仍可能不够。"
          }
          iteration={results.discoveryIteration}
        />
      ) : null}

      {results.discoveryIteration ? (
        <SourceCoverageCard
          title={searchMode === "external" ? "公共网页来源覆盖" : "当前来源覆盖"}
          description="这里展示当前候选池究竟来自哪些 source families 与 connector families，以及哪些 connector 仍然偏弱、不可用或尚未实现，导致 coverage expansion 还不够。"
          sourceCoverage={results.discoveryIteration.sourceCoverage}
        />
      ) : null}

      {searchMode === "external" ? (
        results.configured === false ? (
          <FutureDataModule
            title="公共网页证据搜索"
            description={results.note ?? "当前尚未连接外部搜索能力。配置 OPENAI_API_KEY 后，这里会返回官方站点、LinkedIn、展会与培训活动等公开网页证据。"}
            stateLabel="awaiting external data connection"
          />
        ) : results.externalCandidates?.length ? (
          <div className="space-y-4">
            {results.note ? (
              <Card className="bg-white/94">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Public web evidence</p>
                <p className="mt-3 text-sm leading-7 text-steel">{results.note}</p>
              </Card>
            ) : null}
            <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {results.externalCandidates.map((candidate) => (
                <ExternalDistributorCandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </section>
          </div>
        ) : (
          <EmptyState
            title="未找到可用的公共网页候选"
            description={results.note ?? "当前外部网页没有返回足够清晰的候选分销商信号。可更换国家、放宽关键词，或切回本地记录模式。"}
            eyebrow="public web evidence"
          />
        )
      ) : results.items.length ? (
        <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {results.items.map((distributor) => (
            <DistributorCard key={distributor.id} distributor={distributor} />
          ))}
        </section>
      ) : (
        <EmptyState title={t("common.noDistributors")} description={t("common.noDistributorsDescription")} eyebrow={t("common.localDemoOnly")} />
      )}
    </div>
  );
}
