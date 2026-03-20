import { ActiveFilterBar } from "@/components/ui/active-filter-bar";
import { Card } from "@/components/ui/card";
import { DecisionViewTabs } from "@/components/decision/decision-view-tabs";
import { DistributorComparePanel } from "@/components/distributors/distributor-compare-panel";
import { PageHeader } from "@/components/ui/page-header";
import { DistributorSearchWorkspace } from "@/components/distributors/distributor-search-workspace";
import { OfficialValidationSummaryCard } from "@/components/registry/official-validation-summary-card";
import { ExportActions } from "@/components/reports/export-actions";
import { SaveCurrentViewButton } from "@/components/workspace/save-current-view-button";
import { TrackRecentActivity } from "@/components/workspace/track-recent-activity";
import { buildFilterChips, filterDistributors, parseEntityFilters } from "@/lib/filters";
import { getPersistenceStatusSummary, listCountries, runDistributorSearchFlow } from "@/lib/data";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";
import { summarizeDistributorOfficialValidation } from "@/lib/registry-intelligence";

type PageProps = {
  searchParams?: Promise<{
    country?: string;
    q?: string;
    productFocus?: string;
    searchMode?: "local" | "external";
    evidenceSupport?: string;
    freshness?: string;
    replacementWindow?: string;
    sourceType?: string;
    riskSignal?: string;
    compare?: string;
    decisionState?: "shortlist" | "watch" | "exclude";
    savedView?: string;
    savedViewTitle?: string;
  }>;
};

export default async function DistributorsPage({ searchParams }: PageProps) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const params = (await searchParams) ?? {};
  const [countries, searchResults, persistenceStatus] = await Promise.all([
    listCountries(),
    runDistributorSearchFlow(
      params.q ?? "",
      params.country,
      params.productFocus,
      params.searchMode ?? "local"
    ),
    getPersistenceStatusSummary()
  ]);
  const filters = parseEntityFilters(params);
  const comparedSlugs = (params.compare ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const stateFilteredItems = params.decisionState ? searchResults.items.filter((item) => item.decisionState?.state === params.decisionState) : searchResults.items;
  const chips = buildFilterChips(filters).concat(params.searchMode ? [`searchMode=${params.searchMode}`] : [], params.decisionState ? [`decisionState=${params.decisionState}`] : [], comparedSlugs.length ? [`compare=${comparedSlugs.join(",")}`] : []);
  const filteredResults =
    params.searchMode === "external"
      ? searchResults
      : {
          ...searchResults,
          items: filterDistributors(stateFilteredItems, filters),
          total: filterDistributors(stateFilteredItems, filters).length
        };
  const compareDistributors = comparedSlugs.length ? searchResults.items.filter((item) => comparedSlugs.includes(item.slug)) : [];
  const officialValidationSummary = summarizeDistributorOfficialValidation(filteredResults.items);

  return (
    <div className="space-y-10">
      <Card className="bg-white/94">
        <PageHeader
          eyebrow={t("workspace.execution")}
          title={t("distributors.title")}
          description={t("distributors.description")}
          badgeLabel={t("distributors.badge")}
          badgeTone="execution"
          actions={<div className="flex flex-wrap gap-3"><SaveCurrentViewButton persistenceAvailable={persistenceStatus.databaseAvailable} pageType="distributors" defaultTitle={comparedSlugs.length > 1 ? "Distributor compare view" : params.decisionState ? `Distributors ${params.decisionState} view` : "Distributor working view"} /><ExportActions type="operator" extraParams={{ scope: comparedSlugs.length > 1 ? "distributors-compare" : "distributors-filtered-view", ...params }} /></div>}
        />
      </Card>
      {compareDistributors.length > 1 ? (
        <TrackRecentActivity
          storageKey="recentCompares"
          item={{
            href: `/distributors?compare=${comparedSlugs.join(",")}`,
            title: `Distributor compare: ${compareDistributors.map((item) => item.name).join(" / ")}`,
            subtitle: "Saved compare context from distributor workspace"
          }}
        />
      ) : null}
      <DecisionViewTabs basePath="/distributors" current={params.decisionState} />
      <ActiveFilterBar title="Distributor intelligence filter" chips={chips} clearHref="/distributors" />
      <DistributorComparePanel distributors={compareDistributors} />
      <OfficialValidationSummaryCard
        strongOfficialSupport={officialValidationSummary.strongOfficialSupport}
        partialOfficialSupport={officialValidationSummary.partialOfficialSupport}
        weakOfficialSupport={officialValidationSummary.weakOfficialSupport}
        noMeaningfulOfficialValidation={officialValidationSummary.noMeaningfulOfficialValidation}
      />
      <DistributorSearchWorkspace
        countries={countries}
        initialResults={filteredResults}
        initialCountry={params.country}
        initialQuery={params.q}
        initialProductFocus={params.productFocus}
        initialSearchMode={params.searchMode}
      />
    </div>
  );
}
