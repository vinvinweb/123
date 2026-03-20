import { mapSourceFamily } from "@/lib/source-coverage";
import type {
  CountryAnalysis,
  Distributor,
  DistributorOfficialValidationSummary,
  EvidenceItem,
  OfficialDeviceAccessRelevance,
  OfficialSignalStrength,
  OfficialSourceCategory,
  OfficialSourceFreshness,
  OfficialSourceQualitySummary,
  OfficialSourceSpecificity,
  RegistryAuthorizationSignal,
  RegistryAuthorizationSnapshot,
  RegistryReadinessStatus,
  RegistryRoleType
} from "@/lib/types";

function normalizeText(item: EvidenceItem) {
  return `${item.sourceType} ${item.sourceName} ${item.summary}`.toLowerCase();
}

function isRegistryRelated(item: EvidenceItem) {
  const text = normalizeText(item);
  return (
    text.includes("registry") ||
    text.includes("import") ||
    text.includes("authorization") ||
    text.includes("authorized representative") ||
    text.includes("legal entity") ||
    text.includes("registration holder") ||
    text.includes("government") ||
    text.includes("documentation") ||
    text.includes("qualification")
  );
}

function inferRoleType(item: EvidenceItem): RegistryRoleType {
  const text = normalizeText(item);
  if (text.includes("registration holder")) return "registration holder";
  if (text.includes("authorized representative")) return "authorized representative";
  if (text.includes("legal entity")) return "local legal entity";
  if (text.includes("distributor") && text.includes("import")) return "distributor with import capability";
  if (text.includes("authorization") || text.includes("brand")) return "authorization-related partner";
  return "importer";
}

function inferOfficialCategory(item: EvidenceItem): OfficialSourceCategory {
  const text = normalizeText(item);
  if (text.includes("registration holder")) return "registration-holder records";
  if (text.includes("authorized representative")) return "authorized-representative records";
  if (text.includes("local legal entity") || text.includes("local representation") || text.includes("legal entity")) {
    return "local legal entity / local representative signals";
  }
  if (text.includes("qualification") || text.includes("documentation") || text.includes("submission") || text.includes("requirement")) {
    return "qualification / documentation requirement signals";
  }
  if (text.includes("brand") || text.includes("product") || text.includes("oct") || text.includes("ivus")) {
    return "product / brand-specific regulatory clues";
  }
  return "importer records";
}

function inferEntityName(item: EvidenceItem, fallback: string) {
  const prefix = item.sourceName.split(/[-|·]/)[0]?.trim();
  return prefix && prefix.length > 2 ? prefix : fallback;
}

function inferRelatedProductBrand(item: EvidenceItem) {
  const text = item.summary.toLowerCase();
  if (text.includes("oct")) return "Cardiovascular OCT";
  if (text.includes("ivus")) return "IVUS / intravascular imaging";
  if (text.includes("cardiovascular")) return "Cardiovascular devices";
  return undefined;
}

function daysFromNow(date: string) {
  const time = new Date(date).getTime();
  if (Number.isNaN(time)) return undefined;
  return Math.max(0, Math.round((Date.now() - time) / (1000 * 60 * 60 * 24)));
}

function inferFreshness(item: EvidenceItem): OfficialSourceFreshness {
  const days = daysFromNow(item.date);
  if (days === undefined) return "undated";
  if (days <= 120) return "fresh";
  if (days <= 365) return "recent";
  if (days <= 730) return "aging";
  return "stale";
}

function inferSignalStrength(item: EvidenceItem): OfficialSignalStrength {
  if (item.grade === "A" || item.confidence >= 85) return "strong";
  if (item.grade === "B" || item.confidence >= 65) return "moderate";
  return "weak";
}

function inferSourceSpecificity(item: EvidenceItem): OfficialSourceSpecificity {
  const family = mapSourceFamily(item.sourceType);
  const text = normalizeText(item);
  if (family === "official registry / importer / authorization") return "official-source-specific";
  if (text.includes("authorized representative") || text.includes("registration holder") || text.includes("importer")) return "semi-specific";
  return "broad clue";
}

function inferAccessRelevance(item: EvidenceItem): OfficialDeviceAccessRelevance {
  const text = normalizeText(item);
  if (
    text.includes("importer") ||
    text.includes("registration holder") ||
    text.includes("authorized representative") ||
    text.includes("qualification") ||
    text.includes("documentation")
  ) return "high";
  if (text.includes("brand") || text.includes("product") || text.includes("local legal entity")) return "medium";
  return "low";
}

function inferProductLinkageConfidence(item: EvidenceItem): "high" | "medium" | "low" {
  const text = normalizeText(item);
  if (text.includes("oct") || text.includes("ivus")) return "high";
  if (text.includes("cardiovascular") || text.includes("intravascular") || text.includes("brand")) return "medium";
  return "low";
}

function buildSignals(items: EvidenceItem[], jurisdiction: string, fallbackName: string): RegistryAuthorizationSignal[] {
  return items.filter(isRegistryRelated).map((item) => ({
    entityName: inferEntityName(item, fallbackName),
    roleType: inferRoleType(item),
    officialCategory: inferOfficialCategory(item),
    countryJurisdiction: jurisdiction,
    sourceFamily:
      mapSourceFamily(item.sourceType) === "official registry / importer / authorization"
        ? "official registry / importer / authorization"
        : mapSourceFamily(item.sourceType),
    sourceLink: item.url,
    evidenceDate: item.date,
    confidence: item.confidence,
    signalStrength: inferSignalStrength(item),
    sourceSpecificity: inferSourceSpecificity(item),
    freshness: inferFreshness(item),
    accessRelevance: inferAccessRelevance(item),
    productBrandLinkageConfidence: inferProductLinkageConfidence(item),
    relatedProductBrand: inferRelatedProductBrand(item)
  }));
}

function determineReadinessStatus(
  signalCount: number,
  importerCount: number,
  authorizationCount: number,
  quality: OfficialSourceQualitySummary
): RegistryReadinessStatus {
  if (
    signalCount >= 4 &&
    importerCount >= 1 &&
    authorizationCount >= 1 &&
    quality.signalStrength === "strong" &&
    quality.accessRelevance !== "low"
  ) return "strong registry-backed readiness";

  if (
    signalCount >= 2 &&
    (importerCount >= 1 || authorizationCount >= 1) &&
    quality.signalStrength !== "weak"
  ) return "partial registry-backed readiness";

  if (signalCount >= 1) return "weak registry-backed readiness";
  return "no meaningful official validation found";
}

function summarizeQuality(signals: RegistryAuthorizationSignal[]): OfficialSourceQualitySummary {
  if (!signals.length) {
    return {
      signalStrength: "weak",
      sourceSpecificity: "broad clue",
      freshness: "undated",
      accessRelevance: "low",
      productBrandLinkageConfidence: "low",
      summary: "Official-source quality remains weak because no specific importer, holder, representative, or product-linked signal is currently visible."
    };
  }

  const strongCount = signals.filter((item) => item.signalStrength === "strong").length;
  const specificityCount = signals.filter((item) => item.sourceSpecificity === "official-source-specific").length;
  const freshCount = signals.filter((item) => item.freshness === "fresh" || item.freshness === "recent").length;
  const highRelevanceCount = signals.filter((item) => item.accessRelevance === "high").length;
  const productLinkedCount = signals.filter((item) => item.productBrandLinkageConfidence === "high" || item.productBrandLinkageConfidence === "medium").length;

  const signalStrength: OfficialSignalStrength = strongCount >= 2 ? "strong" : strongCount >= 1 ? "moderate" : "weak";
  const sourceSpecificity: OfficialSourceSpecificity =
    specificityCount >= 2 ? "official-source-specific" : specificityCount >= 1 ? "semi-specific" : "broad clue";
  const freshness: OfficialSourceFreshness =
    freshCount >= 2 ? "fresh" : freshCount >= 1 ? "recent" : signals.some((item) => item.freshness === "aging") ? "aging" : signals.some((item) => item.freshness === "stale") ? "stale" : "undated";
  const accessRelevance: OfficialDeviceAccessRelevance =
    highRelevanceCount >= 2 ? "high" : highRelevanceCount >= 1 ? "medium" : "low";
  const productBrandLinkageConfidence =
    productLinkedCount >= 2 ? "high" : productLinkedCount >= 1 ? "medium" : "low";

  return {
    signalStrength,
    sourceSpecificity,
    freshness,
    accessRelevance,
    productBrandLinkageConfidence,
    summary: `Official-source quality currently reads as ${signalStrength} strength, ${sourceSpecificity} specificity, ${freshness} freshness, ${accessRelevance} device-access relevance, and ${productBrandLinkageConfidence} product / brand linkage confidence.`
  };
}

function buildSnapshot(signals: RegistryAuthorizationSignal[], summaryFallback: string): RegistryAuthorizationSnapshot {
  const importerCapableSignals = signals.filter((item) => item.roleType === "importer" || item.roleType === "distributor with import capability").length;
  const authorizationHolderClues = signals.filter((item) => item.roleType === "registration holder" || item.roleType === "authorization-related partner").length;
  const localRepresentationClues = signals.filter((item) => item.roleType === "authorized representative" || item.roleType === "local legal entity").length;
  const qualificationDocumentationClues = signals.filter((item) => item.officialCategory === "qualification / documentation requirement signals").length;
  const productBrandSpecificClues = signals.filter((item) => item.officialCategory === "product / brand-specific regulatory clues").length;
  const officialSourceQuality = summarizeQuality(signals);
  const readinessStatus = determineReadinessStatus(signals.length, importerCapableSignals, authorizationHolderClues, officialSourceQuality);

  const officialSourceGaps = [
    importerCapableSignals < 1 ? "Importer evidence weak." : null,
    authorizationHolderClues < 1 ? "Holder visibility limited." : null,
    localRepresentationClues < 1 ? "Representative structure unclear." : null,
    qualificationDocumentationClues < 1 ? "Qualification burden only weakly evidenced." : null,
    productBrandSpecificClues < 1 ? "Product-specific access clues remain limited." : null
  ].filter(Boolean) as string[];

  const summary =
    readinessStatus === "strong registry-backed readiness"
      ? "Official-source depth indicates a credible access and authorization path with stronger importer, holder, and access-relevant support."
      : readinessStatus === "partial registry-backed readiness"
        ? "Official-source support is meaningful but still incomplete across one or more importer, holder, representative, or product-linkage categories."
        : readinessStatus === "weak registry-backed readiness"
          ? "Only limited official validation is visible so far, which constrains confidence in access readiness and distributor de-risking."
          : summaryFallback;

  const implications = [
    readinessStatus === "strong registry-backed readiness"
      ? "Official-source support suggests the country or entity has a more actionable access structure for OCT-related planning."
      : "Official-source support is not yet strong enough to treat access readiness as de-risked.",
    officialSourceQuality.accessRelevance === "low" ? "Visible official-source material is still weakly tied to real device access requirements." : null,
    officialSourceQuality.productBrandLinkageConfidence === "low" ? "Product or brand linkage remains too weak for strong access-readiness confidence." : null,
    ...officialSourceGaps
  ].filter(Boolean) as string[];

  return {
    signals,
    officialEntitiesFound: new Set(signals.map((item) => item.entityName)).size,
    importerCapableSignals,
    authorizationHolderClues,
    localRepresentationClues,
    qualificationDocumentationClues,
    productBrandSpecificClues,
    registryBackedEvidenceCount: signals.length,
    readinessStatus,
    officialSourceQuality,
    summary,
    implications,
    officialSourceGaps
  };
}

export function buildCountryRegistrySnapshot(country: CountryAnalysis): RegistryAuthorizationSnapshot {
  const signals = buildSignals(country.evidence, country.name, country.name);
  return buildSnapshot(signals, "No meaningful registry-backed readiness signal has been found yet for this target country.");
}

export function buildDistributorRegistrySnapshot(distributor: Distributor): RegistryAuthorizationSnapshot {
  const signals = buildSignals(distributor.evidence, distributor.countryName, distributor.name);
  return buildSnapshot(signals, "No meaningful official validation has been found yet for this distributor.");
}

export function summarizeDistributorOfficialValidation(distributors: Distributor[]) {
  const snapshots = distributors.map((item) => ({ distributor: item, snapshot: buildDistributorRegistrySnapshot(item) }));

  return {
    strongOfficialSupport: snapshots.filter((item) => item.snapshot.readinessStatus === "strong registry-backed readiness").length,
    partialOfficialSupport: snapshots.filter((item) => item.snapshot.readinessStatus === "partial registry-backed readiness").length,
    weakOfficialSupport: snapshots.filter((item) => item.snapshot.readinessStatus === "weak registry-backed readiness").length,
    noMeaningfulOfficialValidation: snapshots.filter((item) => item.snapshot.readinessStatus === "no meaningful official validation found").length
  };
}

export function buildDistributorOfficialValidationSummary(distributor: Distributor, snapshot: RegistryAuthorizationSnapshot): DistributorOfficialValidationSummary {
  const commercialStrong = distributor.score.totalScore >= 70;
  const officialStrong = snapshot.readinessStatus === "strong registry-backed readiness";
  const officialWeak =
    snapshot.readinessStatus === "weak registry-backed readiness" ||
    snapshot.readinessStatus === "no meaningful official validation found";
  const commercialUnclear = distributor.score.totalScore < 70;

  if (commercialStrong && officialStrong) {
    return {
      interpretation: "commercial-strong + official-strong",
      summary: "This candidate currently combines stronger commercial fit with deeper official-source-backed validation support.",
      implications: [
        "Commercial fit and official-source support are aligned enough to support deeper qualification work.",
        "This is the most decision-ready combination in the current validation model."
      ]
    };
  }

  if (commercialStrong && officialWeak) {
    return {
      interpretation: "commercial-strong + official-weak",
      summary: "Commercial fit looks attractive, but official-source support is still too thin to treat access readiness as de-risked.",
      implications: [
        "Do not confuse commercial strength with importer, holder, or authorization readiness.",
        ...snapshot.officialSourceGaps.slice(0, 3)
      ]
    };
  }

  if (officialStrong && commercialUnclear) {
    return {
      interpretation: "official-strong + commercial-unclear",
      summary: "Official-source support looks stronger than the current commercial-readiness picture, so distributor suitability still needs business-side validation.",
      implications: [
        "Importer or authorization structure may be workable even if channel execution depth remains unclear.",
        "Commercial and hospital-facing capability should be re-validated before moving this candidate up."
      ]
    };
  }

  return {
    interpretation: "insufficient official validation",
    summary: "Official-source depth is still too limited to support strong access-readiness confidence for this distributor.",
    implications: [
      "Current validation should be treated as preliminary.",
      ...snapshot.officialSourceGaps.slice(0, 3)
    ]
  };
}
