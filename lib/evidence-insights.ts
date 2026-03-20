import type { CountryAnalysis, Distributor, EvidenceItem } from "@/lib/types";

export type EvidenceFreshness = "not yet refreshed" | "fresh" | "recent" | "aging" | "stale";

export type EvidenceSupportStatus = "locally_rule_based_only" | "supported_by_public_web" | "weakly_supported";

export type EvidenceSupportRow = {
  label: string;
  detail: string;
  keywords: string[];
};

export function normalizePublicWebSourceType(sourceType: string) {
  const value = sourceType.toLowerCase();

  if (value.includes("official website")) return "official website";
  if (value.includes("linkedin")) return "LinkedIn";
  if (value.includes("brand authorization")) return "brand / authorization";
  if (value.includes("exhibition") || value.includes("congress")) return "exhibition / congress";
  if (value.includes("association") || value.includes("training")) return "association / training";
  return "other public web";
}

export function getEvidenceFreshness(updatedAt?: string): EvidenceFreshness {
  if (!updatedAt) return "not yet refreshed";

  const diffMs = Date.now() - new Date(updatedAt).getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays <= 3) return "fresh";
  if (diffDays <= 14) return "recent";
  if (diffDays <= 45) return "aging";
  return "stale";
}

export function summarizePublicWebEvidence(items: EvidenceItem[], entityType: "country" | "distributor") {
  const sourceTypes = Array.from(new Set(items.map((item) => normalizePublicWebSourceType(item.sourceType))));
  const topSignals = items.slice(0, 3).map((item) => item.summary);
  const averageConfidence = items.length
    ? Math.round(items.reduce((sum, item) => sum + item.confidence, 0) / items.length)
    : 0;

  const combinedText = items.map((item) => `${item.sourceType} ${item.summary}`.toLowerCase()).join(" ");
  const sparse = items.length < 3;

  const opportunities = entityType === "country"
    ? [
        combinedText.includes("training") || combinedText.includes("association") ? "Visible education or association activity may support a clinical-entry narrative." : null,
        combinedText.includes("official") || combinedText.includes("registry") ? "Official public sources improve traceability for initial market-entry screening." : null,
        combinedText.includes("congress") || combinedText.includes("exhibition") ? "Congress or event visibility may indicate reachable channel and education touchpoints." : null
      ].filter(Boolean) as string[]
    : [
        combinedText.includes("authorization") || combinedText.includes("brand") ? "Authorization or brand-adjacent traces may indicate partnership relevance." : null,
        combinedText.includes("training") || combinedText.includes("application") ? "Training or application support traces may support clinically demanding onboarding." : null,
        combinedText.includes("congress") || combinedText.includes("exhibition") ? "Exhibition activity suggests a visible commercial presence in the market." : null
      ].filter(Boolean) as string[];

  const risks = [
    sparse ? "Public web evidence is still sparse and should not be treated as complete market proof." : null,
    combinedText.includes("limited") || combinedText.includes("selective") ? "Signals suggest selective access rather than broad national certainty." : null,
    combinedText.includes("conflict") || combinedText.includes("competing") || combinedText.includes("incumbent") ? "Some public signals may indicate potential incumbent conflict or channel ambiguity." : null
  ].filter(Boolean) as string[];

  return {
    topSignals,
    sourceTypes,
    opportunities: opportunities.length ? opportunities : ["Public web signals are present, but require operator review before stronger conclusions are drawn."],
    risks: risks.length ? risks : ["No hard public-web conflict signal was found yet, but evidence should still be treated cautiously."],
    sparse,
    averageConfidence
  };
}

export function mapEvidenceSupport(rows: EvidenceSupportRow[], items: EvidenceItem[]) {
  const combined = items.map((item) => `${item.sourceType} ${item.summary}`.toLowerCase()).join(" ");

  return rows.map((row) => {
    const matches = row.keywords.filter((keyword) => combined.includes(keyword.toLowerCase())).length;
    const status: EvidenceSupportStatus =
      matches >= 2 ? "supported_by_public_web" : matches === 1 ? "weakly_supported" : "locally_rule_based_only";

    return {
      ...row,
      status
    };
  });
}

function countPublicWebItems(items: EvidenceItem[]) {
  return items.filter((item) => item.sourceType.startsWith("public web /"));
}

export function buildEvidenceRollups(countries: CountryAnalysis[], distributors: Distributor[]) {
  const countryStats = countries.map((country) => {
    const publicItems = countPublicWebItems(country.evidence);
    const summary = summarizePublicWebEvidence(publicItems, "country");
    return {
      type: "country" as const,
      slug: country.slug,
      name: country.name,
      totalItems: publicItems.length,
      confidence: summary.averageConfidence,
      sparse: summary.sparse,
      risks: summary.risks,
      sourceTypes: summary.sourceTypes,
      refreshedAt: country.publicWebRefreshedAt,
      freshness: getEvidenceFreshness(country.publicWebRefreshedAt),
      replacementWindowFlag: country.replacementWindowFlag
    };
  });

  const distributorStats = distributors.map((distributor) => {
    const publicItems = countPublicWebItems(distributor.evidence);
    const summary = summarizePublicWebEvidence(publicItems, "distributor");
    return {
      type: "distributor" as const,
      slug: distributor.slug,
      name: distributor.name,
      countryName: distributor.countryName,
      totalItems: publicItems.length,
      confidence: summary.averageConfidence,
      sparse: summary.sparse,
      risks: summary.risks,
      sourceTypes: summary.sourceTypes,
      refreshedAt: distributor.publicWebRefreshedAt,
      freshness: getEvidenceFreshness(distributor.publicWebRefreshedAt),
      replacementWindowFlag: distributor.replacementWindowFlag
    };
  });

  const totalPublicWebEvidenceItems =
    countryStats.reduce((sum, item) => sum + item.totalItems, 0) +
    distributorStats.reduce((sum, item) => sum + item.totalItems, 0);

  return {
    totalPublicWebEvidenceItems,
    countryStats,
    distributorStats,
    recentlyRefreshedCountries: countryStats
      .filter((item) => item.refreshedAt)
      .sort((a, b) => new Date(b.refreshedAt ?? 0).getTime() - new Date(a.refreshedAt ?? 0).getTime())
      .slice(0, 4),
    recentlyRefreshedDistributors: distributorStats
      .filter((item) => item.refreshedAt)
      .sort((a, b) => new Date(b.refreshedAt ?? 0).getTime() - new Date(a.refreshedAt ?? 0).getTime())
      .slice(0, 4),
    strongestCountries: countryStats
      .filter((item) => item.totalItems > 0)
      .sort((a, b) => b.confidence - a.confidence || b.totalItems - a.totalItems)
      .slice(0, 5),
    strongestDistributors: distributorStats
      .filter((item) => item.totalItems > 0)
      .sort((a, b) => b.confidence - a.confidence || b.totalItems - a.totalItems)
      .slice(0, 5),
    weakestCountries: countryStats
      .filter((item) => item.totalItems === 0 || item.sparse)
      .sort((a, b) => a.totalItems - b.totalItems)
      .slice(0, 5),
    weakestDistributors: distributorStats
      .filter((item) => item.totalItems === 0 || item.sparse)
      .sort((a, b) => a.totalItems - b.totalItems)
      .slice(0, 5),
    ambiguitySignals: [...countryStats, ...distributorStats]
      .filter((item) => item.risks.some((risk) => risk.toLowerCase().includes("ambigu") || risk.toLowerCase().includes("sparse") || risk.toLowerCase().includes("limited")))
      .slice(0, 6)
  };
}
