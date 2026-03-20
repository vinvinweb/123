import { buildEvidenceRollups } from "@/lib/evidence-insights";
import type { CountryAnalysis, Distributor } from "@/lib/types";

export type EntityFilters = {
  evidenceSupport?: "strong" | "weak";
  freshness?: "fresh" | "recent" | "aging" | "stale" | "not-yet-refreshed";
  replacementWindow?: boolean;
  sourceType?: "public-web";
  riskSignal?: boolean;
};

export function parseEntityFilters(
  params:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | { evidenceSupport?: string; freshness?: string; replacementWindow?: string; sourceType?: string; riskSignal?: string }
): EntityFilters {
  const get = (key: string) =>
    params instanceof URLSearchParams ? params.get(key) ?? undefined : Array.isArray(params[key as keyof typeof params]) ? (params[key as keyof typeof params] as string[])[0] : (params[key as keyof typeof params] as string | undefined);

  return {
    evidenceSupport: get("evidenceSupport") === "strong" || get("evidenceSupport") === "weak" ? (get("evidenceSupport") as "strong" | "weak") : undefined,
    freshness: get("freshness") as EntityFilters["freshness"] | undefined,
    replacementWindow: get("replacementWindow") === "true" ? true : undefined,
    sourceType: get("sourceType") === "public-web" ? "public-web" : undefined,
    riskSignal: get("riskSignal") === "true" ? true : undefined
  };
}

function buildCountryStats(countries: CountryAnalysis[]) {
  const rollups = buildEvidenceRollups(countries, []);
  return new Map(rollups.countryStats.map((item) => [item.slug, item]));
}

function buildDistributorStats(distributors: Distributor[]) {
  const rollups = buildEvidenceRollups([], distributors);
  return new Map(rollups.distributorStats.map((item) => [item.slug, item]));
}

export function filterCountries(countries: CountryAnalysis[], filters: EntityFilters) {
  const stats = buildCountryStats(countries);

  return countries.filter((country) => {
    const stat = stats.get(country.slug);
    if (!stat) return true;

    if (filters.evidenceSupport === "strong" && !(stat.totalItems >= 3 && stat.confidence >= 70)) return false;
    if (filters.evidenceSupport === "weak" && stat.totalItems >= 3 && stat.confidence >= 70) return false;
    if (filters.freshness && stat.freshness !== filters.freshness.replaceAll("-", " ")) return false;
    if (filters.replacementWindow && !country.replacementWindowFlag) return false;
    if (filters.sourceType === "public-web" && stat.totalItems === 0) return false;
    if (filters.riskSignal && !stat.risks.some((risk) => /ambigu|sparse|limited|selective|conflict|competing|incumbent/i.test(risk))) return false;

    return true;
  });
}

export function filterDistributors(distributors: Distributor[], filters: EntityFilters) {
  const stats = buildDistributorStats(distributors);

  return distributors.filter((distributor) => {
    const stat = stats.get(distributor.slug);
    if (!stat) return true;

    if (filters.evidenceSupport === "strong" && !(stat.totalItems >= 3 && stat.confidence >= 70)) return false;
    if (filters.evidenceSupport === "weak" && stat.totalItems >= 3 && stat.confidence >= 70) return false;
    if (filters.freshness && stat.freshness !== filters.freshness.replaceAll("-", " ")) return false;
    if (filters.replacementWindow && !distributor.replacementWindowFlag) return false;
    if (filters.sourceType === "public-web" && stat.totalItems === 0) return false;
    if (filters.riskSignal && !stat.risks.some((risk) => /ambigu|sparse|limited|selective|conflict|competing|incumbent/i.test(risk))) return false;

    return true;
  });
}

export function buildFilterChips(filters: EntityFilters) {
  const chips: string[] = [];

  if (filters.evidenceSupport === "strong") chips.push("evidenceSupport=strong");
  if (filters.evidenceSupport === "weak") chips.push("evidenceSupport=weak");
  if (filters.freshness) chips.push(`freshness=${filters.freshness}`);
  if (filters.replacementWindow) chips.push("replacementWindow=true");
  if (filters.sourceType) chips.push(`sourceType=${filters.sourceType}`);
  if (filters.riskSignal) chips.push("riskSignal=true");

  return chips;
}
