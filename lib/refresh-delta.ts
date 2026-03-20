import { getEvidenceFreshness, summarizePublicWebEvidence } from "@/lib/evidence-insights";
import { buildSourceCoverageFromEvidenceItems } from "@/lib/source-coverage";
import type { EvidenceItem, RefreshDeltaSummary } from "@/lib/types";

function riskSignal(item: EvidenceItem) {
  const text = `${item.sourceType} ${item.summary}`.toLowerCase();
  return ["conflict", "competing", "incumbent", "limited", "selective", "risk", "ambigu"].some((keyword) => text.includes(keyword));
}

function supportingSignal(item: EvidenceItem) {
  return !riskSignal(item);
}

function registryStrength(items: EvidenceItem[]) {
  const text = items.map((item) => `${item.sourceType} ${item.summary}`.toLowerCase()).join(" ");
  const importer = text.includes("import");
  const authorization = text.includes("authorization") || text.includes("registration holder");
  const representative = text.includes("representative") || text.includes("legal entity");
  const score = Number(importer) + Number(authorization) + Number(representative);

  if (score >= 2) return "stronger validation support";
  if (score === 1) return "partial validation support";
  return "limited validation support";
}

export function buildRefreshDeltaSummary(input: {
  previousItems: EvidenceItem[];
  currentItems: EvidenceItem[];
  previousRefreshedAt?: string;
  currentRefreshedAt?: string;
}): RefreshDeltaSummary {
  const previousIds = new Set(input.previousItems.map((item) => item.id));
  const currentIds = new Set(input.currentItems.map((item) => item.id));
  const newItems = input.currentItems.filter((item) => !previousIds.has(item.id));
  const removedItems = input.previousItems.filter((item) => !currentIds.has(item.id));

  const previousSourceCoverage = buildSourceCoverageFromEvidenceItems(input.previousItems, Boolean(input.previousItems.length));
  const currentSourceCoverage = buildSourceCoverageFromEvidenceItems(input.currentItems, Boolean(input.currentItems.length));
  const changedSourceCoverage = [
    ...currentSourceCoverage.contributions
      .filter((item) => !previousSourceCoverage.contributions.some((previous) => previous.sourceFamily === item.sourceFamily))
      .map((item) => `New source family visible: ${item.sourceFamily}`),
    ...currentSourceCoverage.contributions
      .filter((item) => {
        const previous = previousSourceCoverage.contributions.find((candidate) => candidate.sourceFamily === item.sourceFamily);
        return previous && item.rawLeadCount > previous.rawLeadCount;
      })
      .map((item) => {
        const previous = previousSourceCoverage.contributions.find((candidate) => candidate.sourceFamily === item.sourceFamily);
        return `${item.sourceFamily} contribution increased from ${previous?.rawLeadCount ?? 0} to ${item.rawLeadCount} leads`;
      })
  ];

  const previousFreshness = getEvidenceFreshness(input.previousRefreshedAt);
  const currentFreshness = getEvidenceFreshness(input.currentRefreshedAt);
  const changedFreshnessState =
    previousFreshness !== currentFreshness ? `${previousFreshness} -> ${currentFreshness}` : undefined;

  const newSupportingSignals = newItems.filter(supportingSignal).map((item) => item.summary).slice(0, 4);
  const newRiskSignals = newItems.filter(riskSignal).map((item) => item.summary).slice(0, 4);

  const previousValidation = registryStrength(input.previousItems);
  const currentValidation = registryStrength(input.currentItems);
  const validationSupportChange =
    previousValidation !== currentValidation ? `${previousValidation} -> ${currentValidation}` : undefined;

  const previousSummary = summarizePublicWebEvidence(input.previousItems, "distributor");
  const currentSummary = summarizePublicWebEvidence(input.currentItems, "distributor");

  let reevaluationStatus: RefreshDeltaSummary["reevaluationStatus"] = "leaves conclusions largely unchanged";
  if (newSupportingSignals.length && currentSummary.averageConfidence >= previousSummary.averageConfidence) {
    reevaluationStatus = "strengthens current conclusions";
  } else if (newRiskSignals.length || removedItems.length > 0) {
    reevaluationStatus = "weakens current conclusions";
  } else if (currentSummary.sparse) {
    reevaluationStatus = "suggests more enrichment is needed";
  }

  const reevaluationSummary =
    reevaluationStatus === "strengthens current conclusions"
      ? "New evidence adds support without changing the business rules. The current working view looks better supported than before."
      : reevaluationStatus === "weakens current conclusions"
        ? "New or missing evidence creates more caution around the prior view, so conclusions should be read more carefully."
        : reevaluationStatus === "suggests more enrichment is needed"
          ? "The latest refresh does not materially change the view yet and still points to the need for broader enrichment."
          : "The latest refresh leaves the current working conclusion broadly unchanged.";

  const nextEnrichmentRecommendations = [
    currentSourceCoverage.sourceGaps.some((item) => item.toLowerCase().includes("official registry")) ? "Expand official registry and importer sources next." : null,
    currentSourceCoverage.sourceGaps.some((item) => item.toLowerCase().includes("linkedin")) ? "Improve LinkedIn enrichment on the retained lead set." : null,
    currentSourceCoverage.sourceGaps.some((item) => item.toLowerCase().includes("authorization")) ? "Expand brand and authorization-related source retrieval." : null,
    currentSourceCoverage.sourceGaps.some((item) => item.toLowerCase().includes("congress")) ? "Add congress, association, and training traces to widen validation context." : null,
    !currentSourceCoverage.sourceFamiliesUsed.length || currentSummary.sparse ? "Broaden public web retrieval to improve signal depth." : null
  ].filter(Boolean) as string[];

  return {
    previousRefreshedAt: input.previousRefreshedAt,
    currentRefreshedAt: input.currentRefreshedAt,
    newEvidenceItemsFound: newItems.length,
    removedOrStaleEvidence: removedItems.map((item) => item.sourceName).slice(0, 5),
    changedSourceCoverage,
    changedFreshnessState,
    newSupportingSignals,
    newRiskSignals,
    validationSupportChange,
    reevaluationStatus,
    reevaluationSummary,
    nextEnrichmentRecommendations: nextEnrichmentRecommendations.length
      ? nextEnrichmentRecommendations
      : ["Continue monitoring public web and registry-related signals before changing the current view."]
  };
}
