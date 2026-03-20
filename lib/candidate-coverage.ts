import { resolveCanonicalCompaniesForDistributors, resolveCanonicalCompaniesForExternalCandidates } from "@/lib/entity-resolution";
import type { CandidateCoverageStatus, CandidateCoverageSummary, Distributor, ExternalDistributorCandidate } from "@/lib/types";

export const COVERAGE_THRESHOLDS = {
  targetMinViable: 20,
  targetMaxViable: 30,
  moderateMinViable: 12,
  limitedMinViable: 6
} as const;

function getCoverageStatus(viableCandidates: number): CandidateCoverageStatus {
  if (viableCandidates >= COVERAGE_THRESHOLDS.targetMinViable) return "strong";
  if (viableCandidates >= COVERAGE_THRESHOLDS.moderateMinViable) return "moderate";
  if (viableCandidates >= COVERAGE_THRESHOLDS.limitedMinViable) return "limited";
  return "insufficient";
}

export function buildDistributorCoverageSummary(
  distributors: Distributor[],
  options?: {
    rawLeadCount?: number;
    relevantCount?: number;
    externalEvidenceSparse?: boolean;
    marketConcentrationPossible?: boolean;
  }
): CandidateCoverageSummary {
  const canonicalized = resolveCanonicalCompaniesForDistributors(distributors);
  const canonicalEntities = canonicalized.canonicalCompanies.length;
  const groups = canonicalized.canonicalCompanies.map((company) =>
    canonicalized.items.filter((item) => item.canonicalCompany?.canonicalId === company.canonicalId)
  );
  const rawLeadsFound = options?.rawLeadCount ?? distributors.length;
  const relevantCandidatesRetained = options?.relevantCount ?? canonicalEntities;
  const evidenceEnrichedCandidates = groups.filter((group) => group.some((item) => item.evidence.length >= 3 || item.contacts.length > 0)).length;
  const scoredCandidates = groups.filter((group) => group.some((item) => item.score.totalScore > 0)).length;
  const viableCandidates = groups.filter((group) => group.some((item) => !item.score.knockout && item.score.totalScore >= 55)).length;
  const coverageStatus = getCoverageStatus(viableCandidates);
  const targetRangeLabel = `${COVERAGE_THRESHOLDS.targetMinViable}-${COVERAGE_THRESHOLDS.targetMaxViable} viable candidates`;

  const summary =
    coverageStatus === "strong"
      ? `Current viable candidate coverage is within the working target range for robust distributor decision support.`
      : `Current viable candidate coverage remains below the working target range of ${targetRangeLabel}. Additional discovery and enrichment are still needed before treating the market as well covered.`;

  const notes = [
    coverageStatus === "strong"
      ? "Current country coverage appears broad enough for more confident comparison and prioritization."
      : "Current canonicalized candidate pool is still too narrow for robust decision support and should not be treated as market-complete.",
    canonicalEntities < rawLeadsFound
      ? `Obvious duplicate or alias-heavy leads have been collapsed into ${canonicalEntities} cautious canonical entities for coverage counting.`
      : null,
    options?.externalEvidenceSparse
      ? "Public web evidence is still sparse, which may be limiting enrichment depth and viable-candidate visibility."
      : null,
    options?.marketConcentrationPossible
      ? "Market concentration may be one reason for limited coverage, but this should be treated as a possibility rather than a certainty."
      : null
  ].filter(Boolean) as string[];

  return {
    rawLeadsFound,
    canonicalEntities,
    relevantCandidatesRetained,
    evidenceEnrichedCandidates,
    scoredCandidates,
    viableCandidates,
    coverageStatus,
    targetRangeLabel,
    summary,
    notes
  };
}

export function buildExternalCandidateCoverageSummary(
  candidates: ExternalDistributorCandidate[],
  configured: boolean,
  note?: string
): CandidateCoverageSummary {
  const canonicalized = resolveCanonicalCompaniesForExternalCandidates(candidates);
  const canonicalEntities = canonicalized.canonicalCompanies.length;
  const rawLeadsFound = candidates.length;
  const relevantCandidatesRetained = canonicalEntities;
  const evidenceEnrichedCandidates = canonicalized.canonicalCompanies.filter((company) => company.relatedEvidenceIds.length >= 2).length;
  const scoredCandidates = 0;
  const viableCandidates = 0;
  const coverageStatus = "insufficient";
  const targetRangeLabel = `${COVERAGE_THRESHOLDS.targetMinViable}-${COVERAGE_THRESHOLDS.targetMaxViable} viable candidates`;

  return {
    rawLeadsFound,
    canonicalEntities,
    relevantCandidatesRetained,
    evidenceEnrichedCandidates,
    scoredCandidates,
    viableCandidates,
    coverageStatus,
    targetRangeLabel,
    summary: configured
      ? `External public web search has produced lead-level evidence, but the current pool is still pre-scoring and below the target range of ${targetRangeLabel}.`
      : `External public web search is not configured, so candidate coverage cannot yet expand beyond the local seeded and saved pool.`,
    notes: [
      configured
        ? "These results represent public web leads and evidence clues, not a fully scored country-wide distributor universe."
        : "OPENAI_API_KEY is required before external public web evidence can improve candidate coverage.",
      canonicalEntities < rawLeadsFound
        ? `Duplicate-looking public web leads have been cautiously reduced to ${canonicalEntities} canonical entities.`
        : null,
      note ?? null
    ].filter(Boolean) as string[]
  };
}

export function buildCountryCoverageMap(countries: Array<{ slug: string }>, distributors: Distributor[]) {
  return Object.fromEntries(
    countries.map((country) => [
      country.slug,
      buildDistributorCoverageSummary(distributors.filter((item) => item.countrySlug === country.slug), {
        marketConcentrationPossible: distributors.filter((item) => item.countrySlug === country.slug).length < COVERAGE_THRESHOLDS.limitedMinViable
      })
    ])
  ) as Record<string, CandidateCoverageSummary>;
}
