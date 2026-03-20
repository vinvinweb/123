import { normalizePublicWebSourceType } from "@/lib/evidence-insights";
import { buildSourceCoverageSummary } from "@/lib/source-coverage";
import type { CandidateCoverageSummary, DiscoveryIteration, Distributor, DistributorLead, ExternalDistributorCandidate } from "@/lib/types";

function normalizeCompanyName(value: string) {
  return value.trim().toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ");
}

export function buildDistributorLeadsFromDistributors(distributors: Distributor[]): DistributorLead[] {
  return distributors.map((item) => {
    const sourceTypes = Array.from(new Set(item.evidence.map((evidence) => normalizePublicWebSourceType(evidence.sourceType))));
    const sourceCount = Math.max(item.evidence.length, sourceTypes.length || 1);
    const enrichmentReadiness =
      item.evidence.length >= 4 || item.contacts.length > 0 ? "ready" : item.evidence.length >= 2 ? "partial" : "early";
    const evaluationReadiness =
      item.score.totalScore >= 55 ? "ready" : item.evidence.length >= 2 ? "partial" : "not_ready";

    return {
      id: `lead-${item.slug}`,
      normalizedCompanyName: normalizeCompanyName(item.name),
      aliases: [item.name],
      sourceCount,
      sourceTypes,
      enrichmentReadiness,
      evaluationReadiness,
      matchedDistributorSlug: item.slug
    };
  });
}

export function buildDistributorLeadsFromExternalCandidates(candidates: ExternalDistributorCandidate[]): DistributorLead[] {
  const deduped = new Map<string, DistributorLead>();

  for (const candidate of candidates) {
    const normalized = normalizeCompanyName(candidate.name);
    const sourceTypes = Array.from(new Set(candidate.evidence.map((item) => normalizePublicWebSourceType(item.sourceType))));
    const sourceCount = candidate.evidence.length;
    const existing = deduped.get(normalized);

    if (existing) {
      existing.aliases = Array.from(new Set([...existing.aliases, candidate.name]));
      existing.sourceTypes = Array.from(new Set([...existing.sourceTypes, ...sourceTypes]));
      existing.sourceCount += sourceCount;
      existing.enrichmentReadiness = existing.sourceCount >= 3 ? "ready" : "partial";
      existing.evaluationReadiness = existing.sourceCount >= 4 ? "partial" : existing.evaluationReadiness;
      continue;
    }

    deduped.set(normalized, {
      id: `lead-${candidate.id}`,
      normalizedCompanyName: normalized,
      aliases: [candidate.name],
      sourceCount,
      sourceTypes,
      enrichmentReadiness: sourceCount >= 3 ? "ready" : sourceCount >= 2 ? "partial" : "early",
      evaluationReadiness: sourceCount >= 4 ? "partial" : "not_ready",
      matchedDistributorSlug: candidate.matchedDistributorSlug
    });
  }

  return Array.from(deduped.values());
}

export function buildDiscoveryIteration(input: {
  coverage: CandidateCoverageSummary;
  leads: DistributorLead[];
  sourceTypesUsed: string[];
  externalConfigured?: boolean;
  officialRegistryConnected?: boolean;
  linkedinComplete?: boolean;
  publicWebEvidenceSparse?: boolean;
  authorizationEvidenceLimited?: boolean;
  congressSignalsLimited?: boolean;
  likelyMarketConcentration?: boolean;
  currentDiscoveryPass?: number;
}): DiscoveryIteration {
  const { coverage, leads, sourceTypesUsed } = input;
  const coverageGaps: string[] = [];

  if (input.publicWebEvidenceSparse) {
    coverageGaps.push("Public web evidence remains sparse, so the lead pool is still shallow.");
  }
  if (!input.externalConfigured) {
    coverageGaps.push("Official registry and wider public-web retrieval are not fully connected yet.");
  }
  if (input.authorizationEvidenceLimited) {
    coverageGaps.push("Authorization evidence is still limited, reducing confidence in distributor relevance.");
  }
  if (input.linkedinComplete === false) {
    coverageGaps.push("LinkedIn enrichment is still incomplete across the current candidate pool.");
  }
  if (input.congressSignalsLimited) {
    coverageGaps.push("Congress, association, and training signals remain limited.");
  }
  if (coverage.evidenceEnrichedCandidates < coverage.relevantCandidatesRetained) {
    coverageGaps.push("Insufficient enrichment depth means many retained candidates are not yet ready for strong evaluation.");
  }
  if (input.likelyMarketConcentration) {
    coverageGaps.push("Likely market concentration may be limiting the available candidate universe, but this remains a possibility rather than a certainty.");
  }

  if (!coverageGaps.length && coverage.coverageStatus !== "strong") {
    coverageGaps.push("Current discovery passes still have not yielded enough viable candidates for robust decision support.");
  }

  const nextExpansionActions = [
    coverage.rawLeadsFound < coverage.relevantCandidatesRetained + 6 ? "Broaden search keywords and adjacent cardiovascular terminology to expand raw lead generation." : null,
    input.publicWebEvidenceSparse ? "Run additional public web retrieval to expand official, exhibition, association, and training signals." : null,
    input.authorizationEvidenceLimited ? "Enrich authorization and brand-adjacent sources before tightening fit judgments." : null,
    input.linkedinComplete === false ? "Improve LinkedIn and company-page enrichment to lift more leads into evaluation-ready status." : null,
    input.congressSignalsLimited ? "Expand congress, association, and training retrieval to surface more clinically relevant channel traces." : null,
    coverage.evidenceEnrichedCandidates < coverage.relevantCandidatesRetained ? "Improve LinkedIn and company-page enrichment so more retained leads become evaluation-ready." : null,
    !input.externalConfigured ? "Connect external search inputs before expecting the system to approach full market coverage." : null
  ].filter(Boolean) as string[];

  if (!nextExpansionActions.length) {
    nextExpansionActions.push("Continue iterative discovery and enrichment until viable candidates are within the working target range.");
  }

  return {
    currentDiscoveryPass: input.currentDiscoveryPass ?? 1,
    sourceTypesUsed: sourceTypesUsed.length ? sourceTypesUsed : ["local seeded / saved records"],
    rawLeadsFound: coverage.rawLeadsFound,
    dedupedLeads: new Set(leads.map((lead) => lead.canonicalCompany?.canonicalId ?? lead.id)).size,
    relevantCandidates: coverage.relevantCandidatesRetained,
    enrichedCandidates: coverage.evidenceEnrichedCandidates,
    scoredCandidates: coverage.scoredCandidates,
    viableCandidates: coverage.viableCandidates,
    coverageGaps,
    nextExpansionActions,
    sourceCoverage: buildSourceCoverageSummary({
      leads,
      externalConfigured: input.externalConfigured,
      officialRegistryConnected: input.officialRegistryConnected,
      linkedinComplete: input.linkedinComplete,
      authorizationSparse: input.authorizationEvidenceLimited,
      congressSignalsLimited: input.congressSignalsLimited
    })
  };
}
