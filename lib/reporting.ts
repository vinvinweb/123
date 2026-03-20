import { buildEvidenceRollups, mapEvidenceSupport, summarizePublicWebEvidence } from "@/lib/evidence-insights";
import { buildDistributorCoverageSummary } from "@/lib/candidate-coverage";
import { buildLeadsFromEvidenceDistributors, buildSourceCoverageSummary, mapSourceFamily } from "@/lib/source-coverage";
import { resolveCanonicalCompaniesForDistributors } from "@/lib/entity-resolution";
import { buildFilterChips, filterCountries, filterDistributors, parseEntityFilters } from "@/lib/filters";
import { buildCountryRegistrySnapshot, buildDistributorOfficialValidationSummary, buildDistributorRegistrySnapshot, summarizeDistributorOfficialValidation } from "@/lib/registry-intelligence";
import { buildCountryAccessReadinessRollup, buildOctAccessIntelligence } from "@/lib/oct-access-intelligence";
import { buildDistributorCapabilityIntelligence } from "@/lib/distributor-enrichment";
import { buildCountrySections, buildDistributorSections, buildWorkingSetSections, createDocumentMeta } from "@/lib/report-templates";
import type { CountryAnalysis, Distributor, EvidenceItem, ExportReport } from "@/lib/types";

export type ReportContextParams = {
  scope?: string;
  evidenceSupport?: string;
  freshness?: string;
  replacementWindow?: string;
  sourceType?: string;
  riskSignal?: string;
  country?: string;
  distributor?: string;
  mode?: string;
  prompt?: string;
  searchMode?: string;
  productFocus?: string;
  q?: string;
  compare?: string;
  decisionState?: string;
  savedView?: string;
  savedViewTitle?: string;
};

function toEvidenceAppendix(title: string, items: EvidenceItem[]) {
  return {
    title,
    items: items.slice(0, 8).map((item) => ({
      sourceName: item.sourceName,
      sourceType: item.sourceType,
      sourceFamily: mapSourceFamily(item.sourceType),
      summary: item.summary,
      url: item.url,
      date: item.date,
      confidence: item.confidence
    }))
  };
}

function buildScopeSummary(input: {
  reportType: string;
  scopeLabel: string;
  activeFilters: string[];
  localCoverage: string;
  publicWebCoverage: string;
  generatedAt: string;
  dataBoundaries: string[];
}) {
  return input;
}

export function buildCountryReport(
  country: CountryAnalysis,
  context: ReportContextParams,
  countryDistributors: Distributor[] = []
): ExportReport {
  const publicItems = country.evidence.filter((item) => item.sourceType.startsWith("public web /"));
  const localItems = country.evidence.filter((item) => !item.sourceType.startsWith("public web /"));
  const summary = summarizePublicWebEvidence(publicItems, "country");
  const registrySnapshot = buildCountryRegistrySnapshot(country);
  const octAccess = buildOctAccessIntelligence(country, registrySnapshot);
  const sourceCoverage = buildSourceCoverageSummary({
    leads: buildLeadsFromEvidenceDistributors(countryDistributors),
    externalConfigured: publicItems.length > 0,
    officialRegistryConnected: publicItems.some((item) => item.sourceType.toLowerCase().includes("registry") || item.sourceType.toLowerCase().includes("authorization")),
    linkedinComplete: publicItems.some((item) => item.sourceType.toLowerCase().includes("linkedin")),
    authorizationSparse: !publicItems.some((item) => item.sourceType.toLowerCase().includes("authorization") || item.sourceType.toLowerCase().includes("brand")),
    congressSignalsLimited: !publicItems.some((item) => item.sourceType.toLowerCase().includes("congress") || item.sourceType.toLowerCase().includes("association") || item.sourceType.toLowerCase().includes("training"))
  });
  const coverage = buildDistributorCoverageSummary(countryDistributors, {
    marketConcentrationPossible: countryDistributors.length < 6,
    externalEvidenceSparse: summary.sparse
  });
  const support = mapEvidenceSupport(
    [
      {
        label: "Current market entry position",
        detail: "Local rule-based market-entry logic for timing, access, and clinical relevance.",
        keywords: ["official", "congress", "training", "association", "distribution"]
      },
      {
        label: "Public opportunity visibility",
        detail: "Potential opportunity support from public web sources.",
        keywords: ["event", "partner", "official", "training", "cardiology"]
      },
      {
        label: "Risk and ambiguity",
        detail: "Potential evidence weakness, selectivity, or incumbent complexity.",
        keywords: ["limited", "selective", "incumbent", "competing", "sparse"]
      }
    ],
    publicItems
  );
  const executiveSummary = `${country.name} should currently be reviewed as a target-country market-entry opportunity with ${country.recommendedEntryMode.toLowerCase()} under a ${country.leadMotion.toLowerCase()} motion. The main question is not portfolio ranking, but whether OCT access barriers, qualification requirements, and channel conditions justify action now.`;

  return {
    id: `report-country-${country.slug}`,
    title: `${country.name} Market Entry Report`,
    createdAt: new Date().toISOString(),
    type: "country",
    template: "country-detail",
    summary: executiveSummary,
    documentMeta: createDocumentMeta("country-detail", "Country detail context"),
    scope: buildScopeSummary({
      reportType: "Country intelligence report",
      scopeLabel: `${country.name} detail context`,
      activeFilters: buildFilterChips(parseEntityFilters(context)),
      localCoverage: `${localItems.length} local seeded / saved evidence items`,
      publicWebCoverage: `${publicItems.length} public web evidence items`,
      generatedAt: new Date().toISOString(),
      dataBoundaries: [
        "Local seeded / rule-based country analysis remains separate from public web evidence.",
        summary.sparse ? "Public web evidence is still sparse and should not be treated as full market validation." : "Public web evidence provides supporting signals, not automatic certainty.",
        "Mock fallback or seeded coverage should not be treated as live external market truth."
      ]
    }),
    sections: buildCountrySections({
      country,
      summary,
      supportBullets: support.map((item) => `${item.label}: ${item.status.replaceAll("_", " ")}`),
      executiveSummary,
      coverage,
      octAccess
    }).concat({
      eyebrow: "Section 13",
      title: "Source Coverage and Source Gaps",
      body: sourceCoverage.summary,
      bullets: [
        ...sourceCoverage.connectors.slice(0, 8).map((item) => `${item.family}: ${item.state}, ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched, ${item.evidenceQualityLabel} evidence quality`),
        ...sourceCoverage.contributions.map((item) => `${item.sourceFamily}: ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched candidates`),
        ...sourceCoverage.connectorGaps,
        ...sourceCoverage.sourceGaps
      ]
    }, ...(country.lastRefreshDelta ? [{
      eyebrow: "Section 14",
      title: "Change Since Last Refresh",
      body: country.lastRefreshDelta.reevaluationSummary,
      bullets: [
        `New evidence items found: ${country.lastRefreshDelta.newEvidenceItemsFound}`,
        ...(country.lastRefreshDelta.newSupportingSignals.length ? country.lastRefreshDelta.newSupportingSignals : ["No major new supporting signal identified."]),
        ...(country.lastRefreshDelta.newRiskSignals.length ? country.lastRefreshDelta.newRiskSignals : []),
        ...(country.lastRefreshDelta.changedSourceCoverage.length ? country.lastRefreshDelta.changedSourceCoverage : []),
        ...country.lastRefreshDelta.nextEnrichmentRecommendations
      ]
    }] : []), {
      eyebrow: country.lastRefreshDelta ? "Section 15" : "Section 14",
      title: "Registry & Authorization Readiness",
      body: registrySnapshot.summary,
      bullets: [
        `Official entities found: ${registrySnapshot.officialEntitiesFound}`,
        `Importer-capable signals: ${registrySnapshot.importerCapableSignals}`,
        `Authorization-holder clues: ${registrySnapshot.authorizationHolderClues}`,
        `Local representation clues: ${registrySnapshot.localRepresentationClues}`,
        `Qualification / documentation clues: ${registrySnapshot.qualificationDocumentationClues}`,
        `Product / brand-specific clues: ${registrySnapshot.productBrandSpecificClues}`,
        `Registry-backed evidence count: ${registrySnapshot.registryBackedEvidenceCount}`,
        `Readiness status: ${registrySnapshot.readinessStatus}`,
        `Official-source quality: ${registrySnapshot.officialSourceQuality.summary}`,
        ...registrySnapshot.implications
      ]
    }, {
      eyebrow: country.lastRefreshDelta ? "Section 16" : "Section 15",
      title: "Evidence Appendix Note",
      body: "Local seeded analysis, public web evidence, and registry / authorization signals remain separated in the appendix and should not be merged without explanation."
    }),
    appendix: [
      toEvidenceAppendix("Condensed local evidence", localItems),
      toEvidenceAppendix("Condensed public web evidence", publicItems)
    ],
    payload: {
      country,
      publicWebSummary: summary,
      support,
      candidateCoverage: coverage,
      octAccess,
      sourceCoverage,
      registrySnapshot
    }
  };
}

export function buildDistributorReport(
  distributor: Distributor,
  context: ReportContextParams,
  countryDistributors: Distributor[] = [distributor]
): ExportReport {
  const publicItems = distributor.evidence.filter((item) => item.sourceType.startsWith("public web /"));
  const localItems = distributor.evidence.filter((item) => !item.sourceType.startsWith("public web /"));
  const canonicalizedCountryDistributors = resolveCanonicalCompaniesForDistributors(countryDistributors);
  const canonicalDistributor = canonicalizedCountryDistributors.items.find((item) => item.slug === distributor.slug) ?? distributor;
  const summary = summarizePublicWebEvidence(publicItems, "distributor");
  const registrySnapshot = buildDistributorRegistrySnapshot(distributor);
  const officialValidation = buildDistributorOfficialValidationSummary(distributor, registrySnapshot);
  const capabilityIntelligence = buildDistributorCapabilityIntelligence(distributor);
  const sourceCoverage = buildSourceCoverageSummary({
    leads: buildLeadsFromEvidenceDistributors(countryDistributors),
    externalConfigured: publicItems.length > 0,
    officialRegistryConnected: publicItems.some((item) => item.sourceType.toLowerCase().includes("registry") || item.sourceType.toLowerCase().includes("authorization")),
    linkedinComplete: publicItems.some((item) => item.sourceType.toLowerCase().includes("linkedin")),
    authorizationSparse: !publicItems.some((item) => item.sourceType.toLowerCase().includes("authorization") || item.sourceType.toLowerCase().includes("brand")),
    congressSignalsLimited: !publicItems.some((item) => item.sourceType.toLowerCase().includes("congress") || item.sourceType.toLowerCase().includes("association") || item.sourceType.toLowerCase().includes("training"))
  });
  const coverage = buildDistributorCoverageSummary(countryDistributors, {
    marketConcentrationPossible: countryDistributors.length < 6,
    externalEvidenceSparse: summary.sparse
  });
  const support = mapEvidenceSupport(
    [
      {
        label: "Distributor fit snapshot",
        detail: "Local fit logic based on channel, clinical access, and service alignment.",
        keywords: ["cardiology", "interventional", "application", "authorization", "distribution"]
      },
      {
        label: "Public partnership clues",
        detail: "Public signals that may support a partnership hypothesis.",
        keywords: ["authorization", "partner", "brand", "training", "congress"]
      },
      {
        label: "Conflict or ambiguity",
        detail: "Public signals suggesting risk or weak certainty.",
        keywords: ["incumbent", "competing", "limited", "selective", "sparse"]
      }
    ],
    publicItems
  );

  return {
    id: `report-distributor-${distributor.slug}`,
    title: `${distributor.name} Intelligence Report`,
    createdAt: new Date().toISOString(),
    type: "distributor",
    template: "distributor-detail",
    summary: distributor.score.suggestedAction,
    documentMeta: createDocumentMeta("distributor-detail", "Distributor detail context"),
    scope: buildScopeSummary({
      reportType: "Distributor intelligence report",
      scopeLabel: `${distributor.name} detail context`,
      activeFilters: buildFilterChips(parseEntityFilters(context)),
      localCoverage: `${localItems.length} local seeded / saved evidence items`,
      publicWebCoverage: `${publicItems.length} public web evidence items`,
      generatedAt: new Date().toISOString(),
      dataBoundaries: [
        "Local distributor scoring remains separate from public web evidence support.",
        coverage.viableCandidates < 20
          ? "Candidate coverage is currently below the target range of 20-30 viable options for a well-covered country."
          : "Candidate coverage is within the target range for stronger distributor comparison.",
        summary.sparse ? "Public web evidence is still sparse and should not be treated as conclusive partnership proof." : "Public web evidence provides supporting signals, not automatic authorization proof."
      ]
    }),
    sections: buildDistributorSections({
      distributor,
      summary,
      supportBullets: support.map((item) => `${item.label}: ${item.status.replaceAll("_", " ")}`),
      coverage,
      capabilityIntelligence,
      officialValidation
    }).concat({
      eyebrow: "Section 09",
      title: "Canonical Company Identity",
      body: canonicalDistributor.canonicalCompany
        ? `This distributor is currently grouped under the canonical company identity "${canonicalDistributor.canonicalCompany.canonicalCompanyName}".`
        : "No stable canonical company identity has been established yet for this distributor.",
      bullets: canonicalDistributor.canonicalCompany
        ? [
            `Match confidence: ${canonicalDistributor.canonicalCompany.canonicalMatchConfidence}`,
            `Aliases: ${canonicalDistributor.canonicalCompany.aliases.length ? canonicalDistributor.canonicalCompany.aliases.join(", ") : "None captured"}`,
            `Websites: ${canonicalDistributor.canonicalCompany.websites.length ? canonicalDistributor.canonicalCompany.websites.join(", ") : "None captured"}`,
            `Registry / authorization links: ${canonicalDistributor.canonicalCompany.registryAuthorizationLinks.length}`
          ]
        : ["Canonicalization remains unresolved, so this record should be reviewed cautiously against nearby aliases."]
    }, {
      eyebrow: "Section 10",
      title: "Source Coverage and Source Gaps",
      body: sourceCoverage.summary,
      bullets: [
        ...sourceCoverage.connectors.slice(0, 8).map((item) => `${item.family}: ${item.state}, ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched, ${item.evidenceQualityLabel} evidence quality`),
        ...sourceCoverage.contributions.map((item) => `${item.sourceFamily}: ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched candidates`),
        ...sourceCoverage.connectorGaps,
        ...sourceCoverage.sourceGaps
      ]
    }, ...(distributor.lastRefreshDelta ? [{
      eyebrow: "Section 11",
      title: "Change Since Last Refresh",
      body: distributor.lastRefreshDelta.reevaluationSummary,
      bullets: [
        `New evidence items found: ${distributor.lastRefreshDelta.newEvidenceItemsFound}`,
        ...(distributor.lastRefreshDelta.newSupportingSignals.length ? distributor.lastRefreshDelta.newSupportingSignals : ["No major new supporting signal identified."]),
        ...(distributor.lastRefreshDelta.newRiskSignals.length ? distributor.lastRefreshDelta.newRiskSignals : []),
        ...(distributor.lastRefreshDelta.changedSourceCoverage.length ? distributor.lastRefreshDelta.changedSourceCoverage : []),
        ...distributor.lastRefreshDelta.nextEnrichmentRecommendations
      ]
    }] : []), {
      eyebrow: distributor.lastRefreshDelta ? "Section 12" : "Section 11",
      title: "Official Validation & Access Readiness",
      body: registrySnapshot.summary,
      bullets: [
        `Official entities found: ${registrySnapshot.officialEntitiesFound}`,
        `Importer-capable signals: ${registrySnapshot.importerCapableSignals}`,
        `Authorization-holder clues: ${registrySnapshot.authorizationHolderClues}`,
        `Local representation clues: ${registrySnapshot.localRepresentationClues}`,
        `Qualification / documentation clues: ${registrySnapshot.qualificationDocumentationClues}`,
        `Product / brand-specific clues: ${registrySnapshot.productBrandSpecificClues}`,
        `Registry-backed evidence count: ${registrySnapshot.registryBackedEvidenceCount}`,
        `Readiness status: ${registrySnapshot.readinessStatus}`,
        `Official-source quality: ${registrySnapshot.officialSourceQuality.summary}`,
        ...registrySnapshot.implications
      ]
    }, {
      eyebrow: distributor.lastRefreshDelta ? "Section 13" : "Section 12",
      title: "Evidence Appendix Note",
      body: "Local seeded analysis, public web evidence, and registry / authorization signals remain separated in the appendix and should not be merged without explanation."
    }),
    appendix: [
      toEvidenceAppendix("Condensed local evidence", localItems),
      toEvidenceAppendix("Condensed public web evidence", publicItems)
    ],
    payload: {
      distributor,
      publicWebSummary: summary,
      support,
      candidateCoverage: coverage
      ,
      sourceCoverage,
      registrySnapshot,
      officialValidation,
      capabilityIntelligence,
      canonicalCompany: canonicalDistributor.canonicalCompany
    }
  };
}

export function buildOperatorReport(
  countries: CountryAnalysis[],
  distributors: Distributor[],
  context: ReportContextParams
): ExportReport {
  const compareSlugs = (context.compare ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const filters = parseEntityFilters(context);
  const stateFilteredCountries = context.decisionState
    ? countries.filter((item) => item.decisionState?.state === context.decisionState)
    : countries;
  const stateFilteredDistributors = context.decisionState
    ? distributors.filter((item) => item.decisionState?.state === context.decisionState)
    : distributors;
  const scopedCountries = context.scope === "countries-compare" && compareSlugs.length
    ? stateFilteredCountries.filter((item) => compareSlugs.includes(item.slug))
    : stateFilteredCountries;
  const scopedDistributors = context.scope === "distributors-compare" && compareSlugs.length
    ? stateFilteredDistributors.filter((item) => compareSlugs.includes(item.slug))
    : stateFilteredDistributors;
  const filteredCountries = filterCountries(scopedCountries, filters);
  const filteredDistributors = filterDistributors(scopedDistributors, filters);
  const canonicalizedDistributors = resolveCanonicalCompaniesForDistributors(filteredDistributors);
  const rollups = buildEvidenceRollups(filteredCountries, filteredDistributors);
  const template =
    context.scope === "gpt-context"
      ? "gpt-context"
        : context.scope === "operator-evidence-rollup"
          ? "operator-intelligence"
          : "working-set";
  const coverage =
    filteredDistributors.length
      ? buildDistributorCoverageSummary(filteredDistributors, {
          marketConcentrationPossible: filteredDistributors.length < 6,
          externalEvidenceSparse: rollups.totalPublicWebEvidenceItems < 6
        })
      : undefined;
  const sourceCoverage = buildSourceCoverageSummary({
    leads: buildLeadsFromEvidenceDistributors(filteredDistributors),
    externalConfigured: rollups.totalPublicWebEvidenceItems > 0,
    officialRegistryConnected: filteredDistributors.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("registry") || evidence.sourceType.toLowerCase().includes("authorization"))),
    linkedinComplete: filteredDistributors.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("linkedin"))),
    authorizationSparse: !filteredDistributors.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("authorization") || evidence.sourceType.toLowerCase().includes("brand"))),
    congressSignalsLimited: !filteredDistributors.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("congress") || evidence.sourceType.toLowerCase().includes("association") || evidence.sourceType.toLowerCase().includes("training")))
  });
  const officialValidationSummary = summarizeDistributorOfficialValidation(filteredDistributors);
  const accessReadinessRollup = buildCountryAccessReadinessRollup(filteredCountries, buildCountryRegistrySnapshot);
  const latestDeltaBullets = [
    ...filteredCountries
      .filter((item) => item.lastRefreshDelta)
      .slice(0, 2)
      .map((item) => `${item.name}: ${item.lastRefreshDelta?.reevaluationStatus}`),
    ...filteredDistributors
      .filter((item) => item.lastRefreshDelta)
      .slice(0, 3)
      .map((item) => `${item.name}: ${item.lastRefreshDelta?.reevaluationStatus}`)
  ];

  return {
    id: `report-operator-${context.scope ?? "overview"}`,
    title:
      context.scope === "gpt-context"
        ? "GPT Context Intelligence Brief"
        : context.scope === "countries-compare"
          ? "Country Compare Report"
          : context.scope === "distributors-compare"
            ? "Distributor Compare Report"
        : context.scope === "countries-filtered-view"
          ? "Country Working-Set Report"
          : context.scope === "distributors-filtered-view"
            ? "Distributor Working-Set Report"
            : "Operator Intelligence Report",
    createdAt: new Date().toISOString(),
    type: "operator",
    template,
    summary: "Portfolio-level rollup of strongest public web support, weak-support watchlists, ambiguity signals, and next moves.",
    documentMeta: createDocumentMeta(
      template,
      context.scope
        ? context.scope.replaceAll("-", " ")
        : "Operator overview"
    ),
    scope: buildScopeSummary({
      reportType: "Operator / filtered working set report",
      scopeLabel: context.scope
        ? context.scope.replaceAll("-", " ")
        : "operator overview",
      activeFilters: [
        ...buildFilterChips(filters),
        ...(context.decisionState ? [`decisionState=${context.decisionState}`] : []),
        ...(compareSlugs.length ? [`compare=${compareSlugs.join(",")}`] : []),
        ...(context.savedViewTitle ? [`savedView=${context.savedViewTitle}`] : []),
        ...(context.mode ? [`mode=${context.mode}`] : []),
        ...(context.country ? [`country=${context.country}`] : []),
        ...(context.distributor ? [`distributor=${context.distributor}`] : []),
        ...(context.searchMode ? [`searchMode=${context.searchMode}`] : [])
      ],
      localCoverage: `${filteredCountries.length} countries and ${filteredDistributors.length} distributors from local seeded / saved analysis`,
      publicWebCoverage: `${rollups.totalPublicWebEvidenceItems} public web evidence items across current scope`,
      generatedAt: new Date().toISOString(),
      dataBoundaries: [
        "Local seeded / rule-based analysis remains separate from public web evidence rollups.",
        "Public web support improves visibility but does not automatically rewrite score conclusions.",
        coverage && coverage.viableCandidates < 20
          ? "Distributor coverage is still below the target range of 20-30 viable options for robust channel decision support."
          : "Mock fallback or sparse evidence should remain visible in decision reviews."
      ]
    }),
    sections: buildWorkingSetSections({
      countriesCount: filteredCountries.length,
      distributorsCount: filteredDistributors.length,
      strongestBullets: [
        ...rollups.strongestCountries.slice(0, 3).map((item) => `${item.name}: ${item.totalItems} items, confidence ${item.confidence}`),
        ...rollups.strongestDistributors.slice(0, 3).map((item) => `${item.name}: ${item.totalItems} items, confidence ${item.confidence}`)
      ],
      weakestBullets: [
        ...rollups.weakestCountries.slice(0, 3).map((item) => `${item.name}: ${item.totalItems} items, ${item.freshness}`),
        ...rollups.weakestDistributors.slice(0, 3).map((item) => `${item.name}: ${item.totalItems} items, ${item.freshness}`)
      ],
      replacementBullets: [
        ...rollups.strongestCountries.filter((item) => item.replacementWindowFlag).slice(0, 3).map((item) => `${item.name}: replacement signal visible`),
        ...rollups.strongestDistributors.filter((item) => item.replacementWindowFlag).slice(0, 3).map((item) => `${item.name}: replacement signal visible`)
      ],
      riskBullets: rollups.ambiguitySignals.slice(0, 6).map((item) => `${item.name}: ${item.risks[0]}`),
      coverage,
      gptPrompt: context.prompt,
      gptMode: context.mode
    }).concat({
      eyebrow: coverage ? "Section 09" : "Section 07",
      title: "Canonical Entity Coverage",
      body: `Working-set coverage is currently calculated on ${canonicalizedDistributors.canonicalCompanies.length} canonical entities rather than raw duplicate-looking company names.`,
      bullets: canonicalizedDistributors.canonicalCompanies.slice(0, 8).map((item) => `${item.canonicalCompanyName}: ${item.canonicalMatchConfidence}`)
    }, {
      eyebrow: coverage ? "Section 10" : "Section 08",
      title: "OCT Access Readiness Overview",
      body: "This overview summarizes which countries in the current scope look more access-feasible, which remain access-complex, and where distributor capability requirements are the real blocker.",
      bullets: [
        ...accessReadinessRollup.strongerReadinessCountries.map((item) => `${item.name}: ${item.interpretation}`),
        ...accessReadinessRollup.accessBarrierBlockedCountries.map((item) => `${item.name}: ${item.bottleneck}`),
        ...accessReadinessRollup.weakOfficialSourceDepthCountries.map((item) => `${item.name}: ${item.gap}`),
        ...accessReadinessRollup.unclearAccessStructureCountries.map((item) => `${item.name}: ${item.blocker}`),
        ...accessReadinessRollup.distributorCapabilityGapCountries.map((item) => `${item.name}: partner capability gap in ${item.capabilityGap}`)
      ].slice(0, 9)
    }, {
      eyebrow: coverage ? "Section 11" : "Section 09",
      title: "Source Coverage and Source Gaps",
      body: sourceCoverage.summary,
      bullets: [
        ...sourceCoverage.connectors.slice(0, 8).map((item) => `${item.family}: ${item.state}, ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched, ${item.evidenceQualityLabel} evidence quality`),
        ...sourceCoverage.contributions.map((item) => `${item.sourceFamily}: ${item.rawLeadCount} raw leads, ${item.enrichedCandidateCount} enriched candidates`),
        ...sourceCoverage.connectorGaps,
        ...sourceCoverage.sourceGaps
      ]
    }, ...(latestDeltaBullets.length ? [{
      eyebrow: coverage ? "Section 12" : "Section 10",
      title: "Change Since Last Refresh",
      body: "Recent refreshes have updated support visibility across part of the current scope. These deltas should inform where enrichment goes next without silently rewriting the prior business logic.",
      bullets: latestDeltaBullets
    }] : []), {
      eyebrow: latestDeltaBullets.length ? (coverage ? "Section 13" : "Section 11") : (coverage ? "Section 12" : "Section 10"),
      title: "Registry-backed Access Readiness Overview",
      body: "This overview summarizes how much of the current working set has stronger or weaker official validation for import, registration, or authorization readiness.",
      bullets: [
        `Strong registry-backed readiness: ${officialValidationSummary.strongOfficialSupport}`,
        `Partial registry-backed readiness: ${officialValidationSummary.partialOfficialSupport}`,
        `Weak registry-backed readiness: ${officialValidationSummary.weakOfficialSupport}`,
        `No meaningful official validation found: ${officialValidationSummary.noMeaningfulOfficialValidation}`
      ]
    }, {
      eyebrow: latestDeltaBullets.length ? (coverage ? "Section 14" : "Section 12") : (coverage ? "Section 13" : "Section 11"),
      title: "Evidence Appendix Note",
      body: "Local seeded analysis, public web evidence, registry / authorization signals, and change deltas remain separated in the appendix and should not be merged without explanation."
    }),
    appendix: [
      toEvidenceAppendix(
        "Condensed public web evidence sample",
        [...filteredCountries.flatMap((item) => item.evidence), ...filteredDistributors.flatMap((item) => item.evidence)]
          .filter((item) => item.sourceType.startsWith("public web /"))
      )
    ],
    payload: {
      scope: context,
      filteredCountries,
      filteredDistributors: canonicalizedDistributors.items,
      rollups,
      accessReadinessRollup,
      sourceCoverage,
      officialValidationSummary,
      canonicalCompanies: canonicalizedDistributors.canonicalCompanies
    }
  };
}

export function buildReportDownloadText(report: ExportReport, format: "pdf" | "docx") {
  const sectionLines = report.sections.flatMap((section, index) => [
    "--------------------------------------------------------------------------------",
    `${section.eyebrow ? `${section.eyebrow.toUpperCase()} · ` : ""}${index + 1}. ${section.title.toUpperCase()}`,
    "",
    section.body,
    ...(section.bullets?.length ? ["", ...section.bullets.map((item) => `• ${item}`)] : []),
    ""
  ]);

  const lines = [
    "GLOBAL CV CHANNEL INTELLIGENCE & MARKET ENTRY COPILOT",
    "======================================================================",
    "",
    report.documentMeta.packageLabel.toUpperCase(),
    report.title,
    "",
    "REPORT METADATA",
    `Template: ${report.template}`,
    `Format package: ${format.toUpperCase()} structured export preview`,
    `Prepared from: ${report.documentMeta.preparedFrom}`,
    `Deliverable state: ${report.documentMeta.deliverableState}`,
    `Generated at: ${report.createdAt}`,
    "",
    "REPORT SCOPE",
    `Report type: ${report.scope.reportType}`,
    `Scope label: ${report.scope.scopeLabel}`,
    `Active filters: ${report.scope.activeFilters.length ? report.scope.activeFilters.join(", ") : "None"}`,
    `Local coverage: ${report.scope.localCoverage}`,
    `Public web coverage: ${report.scope.publicWebCoverage}`,
    "",
    "DATA BOUNDARIES",
    ...report.scope.dataBoundaries.map((item) => `- ${item}`),
    "",
    "EXECUTIVE SUMMARY",
    report.summary,
    "",
    ...sectionLines,
    "--------------------------------------------------------------------------------",
    "APPENDIX",
    ...(report.appendix ?? []).flatMap((group) => [
      "",
      group.title.toUpperCase(),
      ...group.items.map((item, index) => [
        `${index + 1}. ${item.sourceName}`,
        `   Source type: ${item.sourceType}`,
        `   Date: ${item.date}`,
        `   Summary: ${item.summary}`,
        `   URL: ${item.url}`
      ]).flat(),
      ""
    ])
  ];

  return lines.join("\n");
}
