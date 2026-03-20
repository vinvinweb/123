import { CountryComparePanel } from "@/components/countries/country-compare-panel";
import { ActiveFilterBar } from "@/components/ui/active-filter-bar";
import { Card } from "@/components/ui/card";
import { CountryListPanel } from "@/components/countries/country-list-panel";
import { DecisionViewTabs } from "@/components/decision/decision-view-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { CountryAnalysisWorkspace } from "@/components/countries/country-analysis-workspace";
import { ExportActions } from "@/components/reports/export-actions";
import { SaveCurrentViewButton } from "@/components/workspace/save-current-view-button";
import { TrackRecentActivity } from "@/components/workspace/track-recent-activity";
import { getPersistenceStatusSummary, listCountries } from "@/lib/data";
import { buildFilterChips, filterCountries, parseEntityFilters } from "@/lib/filters";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";

type CountriesPageProps = {
  searchParams?: Promise<{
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

export default async function CountriesPage({ searchParams }: CountriesPageProps) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const params = (await searchParams) ?? {};
  const [countries, persistenceStatus] = await Promise.all([listCountries(), getPersistenceStatusSummary()]);
  const filters = parseEntityFilters(params);
  const comparedSlugs = (params.compare ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const decisionState = params.decisionState;
  const stateFilteredCountries = decisionState ? countries.filter((country) => country.decisionState?.state === decisionState) : countries;
  const filteredCountries = filterCountries(stateFilteredCountries, filters);
  const compareCountries = comparedSlugs.length ? countries.filter((country) => comparedSlugs.includes(country.slug)) : [];
  const chips = buildFilterChips(filters).concat(decisionState ? [`decisionState=${decisionState}`] : [], comparedSlugs.length ? [`compare=${comparedSlugs.join(",")}`] : []);

  return (
    <div className="space-y-10">
      <Card className="bg-white/94">
        <PageHeader
          eyebrow={t("workspace.execution")}
          title={t("countries.title")}
          description={t("countries.description")}
          badgeLabel={t("countries.badge")}
          badgeTone="warning"
          actions={<div className="flex flex-wrap gap-3"><SaveCurrentViewButton persistenceAvailable={persistenceStatus.databaseAvailable} pageType="countries" defaultTitle={comparedSlugs.length > 1 ? "Country compare view" : decisionState ? `Countries ${decisionState} view` : "Country working view"} /><ExportActions type="operator" extraParams={{ scope: comparedSlugs.length > 1 ? "countries-compare" : "countries-filtered-view", ...params }} /></div>}
        />
      </Card>
      {compareCountries.length > 1 ? (
        <TrackRecentActivity
          storageKey="recentCompares"
          item={{
            href: `/countries?compare=${comparedSlugs.join(",")}`,
            title: `Country compare: ${compareCountries.map((item) => item.name).join(" / ")}`,
            subtitle: "Saved compare context from countries workspace"
          }}
        />
      ) : null}
      <DecisionViewTabs basePath="/countries" current={decisionState} />
      <ActiveFilterBar title="Country intelligence filter" chips={chips} clearHref="/countries" />
      <CountryComparePanel countries={compareCountries} />
      <CountryListPanel countries={filteredCountries} />
      <CountryAnalysisWorkspace countries={countries} />
    </div>
  );
}
