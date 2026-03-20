import type {
  Distributor,
  DistributorLead,
  EvidenceItem,
  ExternalDistributorCandidate,
  SourceConnectorFamily,
  SourceConnectorState,
  SourceConnectorSummary,
  SourceContribution,
  SourceCoverageSummary,
  SourceFamily
} from "@/lib/types";

export const SOURCE_FAMILIES: SourceFamily[] = [
  "public web search",
  "company website",
  "LinkedIn",
  "official registry / importer / authorization",
  "brand / distributor pages",
  "congress / association / training",
  "tender / procurement",
  "other public web"
];

export const SOURCE_CONNECTOR_FAMILIES: SourceConnectorFamily[] = [
  "public web search",
  "company website deep",
  "LinkedIn enrichment",
  "official registry / importer",
  "authorization-holder",
  "local representation",
  "qualification / documentation",
  "brand / distributor pages",
  "congress / association / training",
  "tender / procurement",
  "other public web"
];

type SourceCoverageInput = {
  leads: DistributorLead[];
  externalConfigured?: boolean;
  officialRegistryConnected?: boolean;
  linkedinComplete?: boolean;
  authorizationSparse?: boolean;
  congressSignalsLimited?: boolean;
};

function hasAny(values: string[], keywords: string[]) {
  const normalized = values.map((value) => value.toLowerCase());
  return keywords.some((keyword) => normalized.some((value) => value.includes(keyword)));
}

function getConfidenceBucket(rawLeadCount: number, enrichedCandidateCount: number): SourceConnectorSummary["evidenceQualityLabel"] {
  if (enrichedCandidateCount >= 3 || rawLeadCount >= 4) return "high";
  if (enrichedCandidateCount >= 1 || rawLeadCount >= 2) return "moderate";
  if (rawLeadCount === 1) return "emerging";
  return "limited";
}

export function mapSourceFamily(value: string): SourceFamily {
  const normalized = value.toLowerCase();
  if (normalized.includes("public web")) return "public web search";
  if (
    normalized.includes("official company about page") ||
    normalized.includes("official product or brand page") ||
    normalized.includes("company leadership or team page") ||
    normalized.includes("company support or service page") ||
    normalized.includes("company contact page") ||
    normalized.includes("company news page") ||
    normalized.includes("official website") ||
    normalized.includes("company website") ||
    normalized.includes("about page") ||
    normalized.includes("products page") ||
    normalized.includes("leadership") ||
    normalized.includes("support/service") ||
    normalized.includes("contact page")
  ) return "company website";
  if (normalized.includes("linkedin")) return "LinkedIn";
  if (
    normalized.includes("official registry") ||
    normalized.includes("importer") ||
    normalized.includes("registration holder") ||
    normalized.includes("authorized representative") ||
    normalized.includes("qualification") ||
    normalized.includes("documentation")
  ) return "official registry / importer / authorization";
  if (
    normalized.includes("brand authorization") ||
    normalized.includes("official distributor listing") ||
    normalized.includes("regional partner") ||
    normalized.includes("partner page") ||
    normalized.includes("brand / distributor")
  ) return "brand / distributor pages";
  if (
    normalized.includes("congress") ||
    normalized.includes("association") ||
    normalized.includes("training") ||
    normalized.includes("workshop") ||
    normalized.includes("exhibition")
  ) return "congress / association / training";
  if (normalized.includes("tender") || normalized.includes("procurement")) return "tender / procurement";
  return "other public web";
}

export function mapSourceConnectorFamilies(value: string): SourceConnectorFamily[] {
  const normalized = value.toLowerCase();
  const families = new Set<SourceConnectorFamily>();

  if (normalized.includes("public web")) families.add("public web search");
  if (
    normalized.includes("official website") ||
    normalized.includes("company website") ||
    normalized.includes("official company about page") ||
    normalized.includes("official product or brand page") ||
    normalized.includes("company leadership or team page") ||
    normalized.includes("company support or service page") ||
    normalized.includes("company contact page") ||
    normalized.includes("company news page") ||
    normalized.includes("about page") ||
    normalized.includes("products") ||
    normalized.includes("brands") ||
    normalized.includes("partners") ||
    normalized.includes("leadership") ||
    normalized.includes("support") ||
    normalized.includes("contact")
  ) families.add("company website deep");
  if (normalized.includes("linkedin")) families.add("LinkedIn enrichment");
  if (normalized.includes("official registry") || normalized.includes("importer")) families.add("official registry / importer");
  if (normalized.includes("authorization") || normalized.includes("registration holder") || normalized.includes("authorized representative")) families.add("authorization-holder");
  if (normalized.includes("local representation") || normalized.includes("authorized representative") || normalized.includes("local legal entity")) families.add("local representation");
  if (normalized.includes("qualification") || normalized.includes("documentation")) families.add("qualification / documentation");
  if (
    normalized.includes("brand authorization") ||
    normalized.includes("official distributor listing") ||
    normalized.includes("regional partner") ||
    normalized.includes("partner page") ||
    normalized.includes("brand / distributor")
  ) families.add("brand / distributor pages");
  if (
    normalized.includes("congress") ||
    normalized.includes("association") ||
    normalized.includes("training") ||
    normalized.includes("workshop") ||
    normalized.includes("exhibition")
  ) families.add("congress / association / training");
  if (normalized.includes("tender") || normalized.includes("procurement")) families.add("tender / procurement");

  if (!families.size) {
    families.add("other public web");
  }

  return Array.from(families);
}

function buildContributionMap(items: Array<{ sourceTypes: string[]; enriched: boolean }>): SourceContribution[] {
  const initial = new Map<SourceFamily, SourceContribution>(
    SOURCE_FAMILIES.map((family) => [family, { sourceFamily: family, rawLeadCount: 0, enrichedCandidateCount: 0 }])
  );

  for (const item of items) {
    const families = Array.from(new Set(item.sourceTypes.map(mapSourceFamily)));
    for (const family of families) {
      const current = initial.get(family);
      if (!current) continue;
      current.rawLeadCount += 1;
      if (item.enriched) current.enrichedCandidateCount += 1;
    }
  }

  return Array.from(initial.values()).filter((item) => item.rawLeadCount > 0 || item.enrichedCandidateCount > 0);
}

function buildConnectorMap(items: Array<{ sourceTypes: string[]; enriched: boolean }>, input: SourceCoverageInput): SourceConnectorSummary[] {
  const counts = new Map<SourceConnectorFamily, { rawLeadCount: number; enrichedCandidateCount: number }>(
    SOURCE_CONNECTOR_FAMILIES.map((family) => [family, { rawLeadCount: 0, enrichedCandidateCount: 0 }])
  );

  for (const item of items) {
    const families = Array.from(new Set(item.sourceTypes.flatMap(mapSourceConnectorFamilies)));
    for (const family of families) {
      const current = counts.get(family);
      if (!current) continue;
      current.rawLeadCount += 1;
      if (item.enriched) current.enrichedCandidateCount += 1;
    }
  }

  return SOURCE_CONNECTOR_FAMILIES.map((family) => {
    const contribution = counts.get(family) ?? { rawLeadCount: 0, enrichedCandidateCount: 0 };
    const evidenceQualityLabel = getConfidenceBucket(contribution.rawLeadCount, contribution.enrichedCandidateCount);
    const hasContribution = contribution.rawLeadCount > 0;

    const notImplemented =
      family === "tender / procurement" ||
      ((family === "official registry / importer" || family === "qualification / documentation") &&
        !input.officialRegistryConnected &&
        !hasContribution);

    let state: SourceConnectorState;
    if (hasContribution && (contribution.enrichedCandidateCount >= 1 || contribution.rawLeadCount >= 2)) {
      state = "connected";
    } else if (hasContribution) {
      state = "sparse";
    } else if (notImplemented) {
      state = "not yet implemented";
    } else if (!input.externalConfigured && family !== "other public web") {
      state = "unavailable";
    } else if (
      (family === "LinkedIn enrichment" && input.linkedinComplete === false) ||
      (family === "authorization-holder" && input.authorizationSparse) ||
      (family === "congress / association / training" && input.congressSignalsLimited)
    ) {
      state = "sparse";
    } else {
      state = "available";
    }

    const noteMap: Record<SourceConnectorFamily, string> = {
      "public web search":
        state === "connected"
          ? "Public web retrieval is actively feeding the current lead pool."
          : state === "unavailable"
            ? "Public web retrieval is unavailable until external search configuration is restored."
            : "Public web retrieval can still be expanded to widen lead generation.",
      "company website deep":
        state === "connected"
          ? "Company-site pages beyond the homepage are contributing to enrichment quality."
          : "About, products, brands, partner, service, and leadership pages are still underused or thinly captured.",
      "LinkedIn enrichment":
        state === "connected"
          ? "LinkedIn company signals are helping with positioning and role-depth inference."
          : "LinkedIn enrichment remains partial and should be expanded for stronger commercial and role clues.",
      "official registry / importer":
        state === "connected"
          ? "Official registry or importer traces are contributing to access-readiness validation."
          : "Registry and importer connectivity is still too shallow for strong access-readiness confidence.",
      "authorization-holder":
        state === "connected"
          ? "Authorization-holder and representative clues are visible in the current source set."
          : "Authorization-holder visibility is still weak, limiting confidence in access structure.",
      "local representation":
        state === "connected"
          ? "Local representation signals are visible enough to inform partner structure."
          : "Local representation clues remain incomplete and should be enriched before overcommitting.",
      "qualification / documentation":
        state === "connected"
          ? "Qualification and documentation signals are beginning to inform access-burden interpretation."
          : "Documentation burden remains weakly evidenced and should be treated cautiously.",
      "brand / distributor pages":
        state === "connected"
          ? "Brand and distributor-page traces are contributing partner and authorization clues."
          : "Brand and distributor-page coverage remains sparse relative to the desired enrichment depth.",
      "congress / association / training":
        state === "connected"
          ? "Congress, association, and training traces are supporting clinical credibility inference."
          : "Congress, association, and training traces remain limited and should be expanded.",
      "tender / procurement":
        "Tender and procurement connector depth is not yet implemented in this MVP.",
      "other public web":
        hasContribution
          ? "Other public-web signals are contributing supporting clues outside the main connector families."
          : "Other public-web support is currently minimal."
    };

    return {
      family,
      state,
      rawLeadCount: contribution.rawLeadCount,
      enrichedCandidateCount: contribution.enrichedCandidateCount,
      evidenceQualityLabel,
      note: noteMap[family]
    };
  });
}

function buildConnectorGaps(connectors: SourceConnectorSummary[]): string[] {
  return connectors
    .filter((connector) => connector.state === "sparse" || connector.state === "unavailable" || connector.state === "not yet implemented")
    .filter((connector) => connector.family !== "other public web")
    .slice(0, 5)
    .map((connector) => {
      if (connector.state === "unavailable") {
        return `${connector.family} connector is currently unavailable, so this source family is not contributing to discovery depth.`;
      }

      if (connector.state === "not yet implemented") {
        return `${connector.family} connector is not yet implemented deeply enough to support stronger country/distributor coverage.`;
      }

      return `${connector.family} connector remains sparse, so contribution to candidate coverage and enrichment quality is still limited.`;
    });
}

export function buildSourceCoverageSummary(input: SourceCoverageInput): SourceCoverageSummary {
  const contributions = buildContributionMap(
    input.leads.map((lead) => ({
      sourceTypes: lead.sourceTypes,
      enriched: lead.enrichmentReadiness === "ready" || lead.enrichmentReadiness === "partial"
    }))
  );
  const connectors = buildConnectorMap(
    input.leads.map((lead) => ({
      sourceTypes: lead.sourceTypes,
      enriched: lead.enrichmentReadiness === "ready" || lead.enrichmentReadiness === "partial"
    })),
    input
  );

  const sourceFamiliesUsed = contributions.map((item) => item.sourceFamily);
  const sourceGaps = [
    !input.externalConfigured ? "Public web search is not fully connected, so source expansion remains constrained." : null,
    !input.officialRegistryConnected ? "Official registry / importer / authorization sources are not yet connected." : null,
    !input.linkedinComplete ? "LinkedIn enrichment remains incomplete." : null,
    input.authorizationSparse ? "Brand authorization and distributor-page signals are still sparse." : null,
    input.congressSignalsLimited ? "Congress, association, and training signals remain limited." : null
  ].filter(Boolean) as string[];
  const connectorGaps = buildConnectorGaps(connectors);
  const connectedCount = connectors.filter((item) => item.state === "connected").length;

  return {
    sourceFamiliesUsed,
    contributions,
    connectors,
    connectorGaps,
    sourceGaps,
    summary: sourceFamiliesUsed.length
      ? `Current candidate pool draws from ${sourceFamiliesUsed.length} visible source families and ${connectedCount} connector families are meaningfully contributing today. Coverage is still constrained where connector states remain sparse, unavailable, or not yet implemented.`
      : "Current candidate pool has not yet established meaningful multi-source or connector-level coverage."
  };
}

export function buildLeadsFromEvidenceDistributors(distributors: Distributor[]): DistributorLead[] {
  return distributors.map((distributor) => ({
    id: `lead-${distributor.slug}`,
    normalizedCompanyName: distributor.name.toLowerCase(),
    aliases: [distributor.name],
    sourceCount: distributor.evidence.length || 1,
    sourceTypes: distributor.evidence.length ? distributor.evidence.map((item) => item.sourceType) : ["local seeded / saved records"],
    enrichmentReadiness: distributor.evidence.length >= 3 || distributor.contacts.length > 0 ? "ready" : distributor.evidence.length >= 2 ? "partial" : "early",
    evaluationReadiness: distributor.score.totalScore >= 55 ? "ready" : distributor.evidence.length >= 2 ? "partial" : "not_ready",
    matchedDistributorSlug: distributor.slug
  }));
}

export function buildSourceCoverageFromExternalCandidates(candidates: ExternalDistributorCandidate[]): SourceCoverageSummary {
  const leads: DistributorLead[] = candidates.map((candidate) => ({
    id: `lead-${candidate.id}`,
    normalizedCompanyName: candidate.name.toLowerCase(),
    aliases: [candidate.name],
    sourceCount: candidate.evidence.length,
    sourceTypes: candidate.evidence.map((item) => item.sourceType),
    enrichmentReadiness: candidate.evidence.length >= 3 ? "ready" : candidate.evidence.length >= 2 ? "partial" : "early",
    evaluationReadiness: candidate.evidence.length >= 4 ? "partial" : "not_ready",
    matchedDistributorSlug: candidate.matchedDistributorSlug
  }));

  return buildSourceCoverageSummary({
    leads,
    externalConfigured: true,
    officialRegistryConnected: candidates.some((candidate) => hasAny(candidate.evidence.map((item) => item.sourceType), ["registry", "importer", "qualification"])),
    linkedinComplete: candidates.some((candidate) => hasAny(candidate.evidence.map((item) => item.sourceType), ["linkedin"])),
    authorizationSparse: !candidates.some((candidate) => hasAny(candidate.evidence.map((item) => item.sourceType), ["authorization", "partner page", "distributor listing", "brand"])),
    congressSignalsLimited: !candidates.some((candidate) => hasAny(candidate.evidence.map((item) => item.sourceType), ["congress", "training", "association", "workshop", "exhibition"]))
  });
}

export function buildSourceCoverageFromEvidenceItems(items: EvidenceItem[], configured: boolean): SourceCoverageSummary {
  const leads: DistributorLead[] = items.map((item, index) => ({
    id: `source-item-${index}`,
    normalizedCompanyName: item.sourceName.toLowerCase(),
    aliases: [item.sourceName],
    sourceCount: 1,
    sourceTypes: [item.sourceType],
    enrichmentReadiness: item.confidence >= 70 ? "partial" : "early",
    evaluationReadiness: "not_ready"
  }));

  return buildSourceCoverageSummary({
    leads,
    externalConfigured: configured,
    officialRegistryConnected: items.some((item) => {
      const connectors = mapSourceConnectorFamilies(item.sourceType);
      return connectors.includes("official registry / importer") || connectors.includes("qualification / documentation");
    }),
    linkedinComplete: items.some((item) => mapSourceConnectorFamilies(item.sourceType).includes("LinkedIn enrichment")),
    authorizationSparse: !items.some((item) => mapSourceConnectorFamilies(item.sourceType).includes("authorization-holder") || mapSourceConnectorFamilies(item.sourceType).includes("brand / distributor pages")),
    congressSignalsLimited: !items.some((item) => mapSourceConnectorFamilies(item.sourceType).includes("congress / association / training"))
  });
}
