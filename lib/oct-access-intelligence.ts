import type {
  AccessRuleStrictness,
  CountryAccessReadinessRollup,
  CountryAnalysis,
  OctAccessDocumentationBurden,
  OctAccessIntelligence,
  OctAccessReadinessInterpretation,
  OfficialSourceDepthDetail,
  OfficialSourceDepthStatus,
  RegistryAuthorizationSnapshot
} from "@/lib/types";

function toDepthStatus(count: number): OfficialSourceDepthStatus {
  if (count >= 2) return "covered";
  if (count === 1) return "partial";
  return "sparse";
}

function toStrictness(value: number): AccessRuleStrictness {
  if (value <= 0) return "lower";
  if (value === 1) return "moderate";
  return "high";
}

function createDepthDetail(count: number, label: string): OfficialSourceDepthDetail {
  const status = toDepthStatus(count);
  return {
    count,
    status,
    qualitySummary:
      status === "covered"
        ? `${label} show visible depth across more than one relevant official-source clue.`
        : status === "partial"
          ? `${label} are visible but still too thin for strong certainty.`
          : `${label} remain sparse and should not be treated as de-risked.`
  };
}

function buildOfficialSourceDepth(country: CountryAnalysis, registrySnapshot: RegistryAuthorizationSnapshot) {
  const importerRecords = createDepthDetail(registrySnapshot.importerCapableSignals, "Importer records");
  const registrationHolderRecords = createDepthDetail(registrySnapshot.authorizationHolderClues, "Registration-holder records");
  const authorizedRepresentativeRecords = createDepthDetail(
    registrySnapshot.signals.filter((item) => item.officialCategory === "authorized-representative records").length,
    "Authorized-representative records"
  );
  const localRepresentationSignals = createDepthDetail(registrySnapshot.localRepresentationClues, "Local representation signals");
  const qualificationDocumentationSignals = createDepthDetail(registrySnapshot.qualificationDocumentationClues, "Qualification and documentation signals");
  const productBrandSpecificRegulatoryClues = createDepthDetail(registrySnapshot.productBrandSpecificClues, "Product or brand-specific regulatory clues");
  const otherPublicWebSupport = createDepthDetail(
    country.evidence.filter((item) => item.sourceType.startsWith("public web /")).length >= 4
      ? 2
      : country.evidence.filter((item) => item.sourceType.startsWith("public web /")).length >= 1
        ? 1
        : 0,
    "Other public-web support"
  );

  const gaps = [
    ...registrySnapshot.officialSourceGaps,
    productBrandSpecificRegulatoryClues.count < 1 ? "Product-specific regulatory clues remain limited." : null
  ].filter(Boolean) as string[];

  return {
    importerRecords,
    registrationHolderRecords,
    authorizedRepresentativeRecords,
    localRepresentationSignals,
    qualificationDocumentationSignals,
    productBrandSpecificRegulatoryClues,
    otherPublicWebSupport,
    summary:
      gaps.length
        ? "Official-source depth is still uneven across importer, holder, representative, qualification, and product-linkage categories, so access-readiness should stay evidence-aware."
        : "Official-source depth is visible across the main access categories, which supports a stronger access-readiness interpretation.",
    gaps
  };
}

function determineDocumentationBurden(country: CountryAnalysis, registrySnapshot: RegistryAuthorizationSnapshot): OctAccessDocumentationBurden {
  if (
    country.scoreBreakdown.marketAccessibility < 9 ||
    country.scoreBreakdown.octEducationReadiness < 8 ||
    registrySnapshot.qualificationDocumentationClues < 1 ||
    registrySnapshot.officialSourceQuality.accessRelevance === "low"
  ) {
    return "high";
  }

  if (
    country.scoreBreakdown.marketAccessibility < 12 ||
    country.scoreBreakdown.paymentReimbursement < 7 ||
    registrySnapshot.readinessStatus === "partial registry-backed readiness"
  ) {
    return "moderate";
  }

  return "manageable";
}

function determineReadinessInterpretation(country: CountryAnalysis, registrySnapshot: RegistryAuthorizationSnapshot, burden: OctAccessDocumentationBurden): OctAccessReadinessInterpretation {
  if (
    country.overallScore >= 70 &&
    (burden === "high" || registrySnapshot.officialSourceGaps.length >= 2)
  ) {
    return "commercially promising but access-complex";
  }

  if (
    registrySnapshot.readinessStatus === "strong registry-backed readiness" &&
    registrySnapshot.officialSourceQuality.accessRelevance !== "low"
  ) {
    return "access-feasible with strong local partner";
  }

  if (
    country.overallScore >= 60 &&
    (registrySnapshot.readinessStatus === "partial registry-backed readiness" || registrySnapshot.officialSourceQuality.sourceSpecificity !== "broad clue")
  ) {
    return "access-feasible but evidence still weak";
  }

  return "access-readiness currently unclear";
}

function determineLikelyBottleneckType(country: CountryAnalysis, registrySnapshot: RegistryAuthorizationSnapshot, burden: OctAccessDocumentationBurden) {
  if (registrySnapshot.importerCapableSignals < 1) {
    return "Importer role criticality remains the most visible bottleneck.";
  }

  if (registrySnapshot.authorizationHolderClues < 1) {
    return "Registration-holder dependency remains the main bottleneck.";
  }

  if (registrySnapshot.localRepresentationClues < 1) {
    return "Local representation structure remains the main bottleneck.";
  }

  if (burden === "high") {
    return "Documentation and qualification burden remain the main bottleneck.";
  }

  if (country.scoreBreakdown.octEducationReadiness < 8) {
    return "Clinical qualification and OCT education readiness remain the main bottleneck.";
  }

  return "No single dominant access bottleneck is visible yet, but partner qualification still needs validation.";
}

export function buildOctAccessIntelligence(country: CountryAnalysis, registrySnapshot: RegistryAuthorizationSnapshot): OctAccessIntelligence {
  const qualificationDocumentationBurden = determineDocumentationBurden(country, registrySnapshot);
  const readinessInterpretation = determineReadinessInterpretation(country, registrySnapshot, qualificationDocumentationBurden);
  const officialSourceDepth = buildOfficialSourceDepth(country, registrySnapshot);
  const importerRoleStrictness = toStrictness((country.scoreBreakdown.marketAccessibility < 11 ? 1 : 0) + (registrySnapshot.importerCapableSignals < 1 ? 2 : 0));
  const registrationHolderDependency = toStrictness((registrySnapshot.authorizationHolderClues < 1 ? 2 : 0) + (country.scoreBreakdown.marketAccessibility < 10 ? 1 : 0));
  const authorizedRepresentativeDependency = toStrictness((officialSourceDepth.authorizedRepresentativeRecords.count < 1 ? 1 : 0) + (country.scoreBreakdown.marketAccessibility < 11 ? 1 : 0));
  const localLegalEntityDependence = toStrictness((registrySnapshot.localRepresentationClues < 1 ? 1 : 0) + (country.channelOpenState !== "Open" ? 1 : 0));

  const keyAccessBarriers = [
    country.scoreBreakdown.marketAccessibility < 10 ? "Import and market-access pathway still needs stronger validation." : null,
    country.scoreBreakdown.octEducationReadiness < 8 ? "Clinical OCT qualification and education readiness remain incomplete." : null,
    country.scoreBreakdown.paymentReimbursement < 7 ? "Payment / reimbursement conditions may slow premium OCT adoption." : null,
    registrySnapshot.importerCapableSignals < 1 ? "Importer evidence is still weak or missing." : null,
    registrySnapshot.authorizationHolderClues < 1 ? "Registration-holder or authorization-holder support is still weak or missing." : null,
    registrySnapshot.localRepresentationClues < 1 ? "Local representation structure remains unclear." : null,
    registrySnapshot.qualificationDocumentationClues < 1 ? "Qualification and documentation burden is only weakly evidenced." : null,
    registrySnapshot.productBrandSpecificClues < 1 ? "Product-specific access clues remain limited." : null
  ].filter(Boolean) as string[];

  const likelyRequiredEntityRoles = Array.from(new Set([
    "importer",
    "registration holder",
    officialSourceDepth.authorizedRepresentativeRecords.count > 0 || country.scoreBreakdown.marketAccessibility < 12 ? "authorized representative / local representation" : null,
    country.scoreBreakdown.marketAccessibility < 11 ? "local legal entity support" : null
  ].filter(Boolean))) as string[];

  const importerRequirements = [
    registrySnapshot.importerCapableSignals > 0
      ? "Importer-capable evidence is visible, but operational ownership still needs entity-level confirmation."
      : "No stable importer-capable path is visible yet, so distributor selection should prioritize import capability first.",
    importerRoleStrictness !== "lower"
      ? "Importer role remains critical to whether OCT access can move beyond a commercial conversation."
      : "Importer role still matters, but current evidence suggests a more manageable access structure."
  ];

  const registrationHolderRequirements = [
    registrySnapshot.authorizationHolderClues > 0
      ? "Registration-holder clues are visible, but product-scope alignment still needs validation."
      : "Registration-holder structure is not yet visible enough for de-risked access planning.",
    "Country recommendation should assume registration-holder dependency may affect timing, documentation, and partner selection."
  ];

  const authorizedRepresentativeRequirements = [
    officialSourceDepth.authorizedRepresentativeRecords.count > 0
      ? "Authorized-representative traces are visible and should be mapped early into access planning."
      : "Authorized representative need is still weakly evidenced and should be explicitly validated.",
    "Local representation should be treated as an access-readiness requirement, not only a compliance afterthought."
  ];

  const localLegalEntityImplications = [
    localLegalEntityDependence === "high"
      ? "Local legal entity structure likely has material influence on who can carry import or authorization responsibilities."
      : "Local legal entity burden appears more manageable, but entity-role allocation still matters.",
    "Distributor selection should favor partners that can either host the required local structure or coordinate it credibly."
  ];

  const requiredPartnerCapabilities = Array.from(new Set([
    "import capability",
    registrationHolderDependency !== "lower" ? "authorization support" : null,
    authorizedRepresentativeDependency !== "lower" || localLegalEntityDependence !== "lower" ? "local representation" : null,
    registrySnapshot.officialSourceQuality.sourceSpecificity !== "official-source-specific" ? "registry familiarity" : null,
    "hospital access",
    country.scoreBreakdown.octEducationReadiness < 10 ? "training / education capability" : null
  ].filter(Boolean))) as string[];

  const capabilityRequirementReasons = [
    importerRoleStrictness !== "lower" ? "Import capability matters because importer role criticality is still high in the current country-access view." : null,
    registrationHolderDependency !== "lower" ? "Authorization support matters because registration-holder dependency remains material in this market." : null,
    authorizedRepresentativeDependency !== "lower" || localLegalEntityDependence !== "lower" ? "Local representation matters because the representative or local entity structure still affects access-readiness confidence." : null,
    registrySnapshot.officialSourceQuality.sourceSpecificity !== "official-source-specific" ? "Registry familiarity matters because official-source specificity is still not strong enough to treat the access pathway as routine." : null,
    country.scoreBreakdown.octEducationReadiness < 10 ? "Training and education capability matter because OCT qualification and clinical onboarding remain part of market-entry feasibility." : null,
    "Hospital access matters because a distributor that cannot translate access into cath-lab or cardiology traction will not resolve the entry bottleneck."
  ].filter(Boolean) as string[];

  const likelyImporterAuthorizationStructure =
    registrySnapshot.readinessStatus === "strong registry-backed readiness"
      ? "Best-fit structure likely combines importer-capable local partner support with an identifiable holder / representative pathway."
      : registrySnapshot.readinessStatus === "partial registry-backed readiness"
        ? "Best-fit structure likely requires a strong distributor that can support import and coordinate authorization, representation, or local entity needs with partial official support."
        : "Best-fit structure is still unclear and should assume the need for a stronger importer / authorization-capable local partner before broader commercial push.";

  const accessReadinessImplications = [
    readinessInterpretation === "commercially promising but access-complex"
      ? "Commercial interest may be justified, but access structure should be de-risked before stronger market commitment."
      : readinessInterpretation === "access-feasible with strong local partner"
        ? "Country can be approached if partner selection emphasizes import, authorization, local representation, and execution capability."
        : readinessInterpretation === "access-feasible but evidence still weak"
          ? "Country may be workable, but the evidence base is not yet strong enough for confident access-readiness claims."
          : "Current evidence is not strong enough to state a reliable access-readiness path.",
    qualificationDocumentationBurden === "high"
      ? "Documentation and qualification work should be treated as a front-end go-to-market constraint."
      : qualificationDocumentationBurden === "moderate"
        ? "Documentation burden looks manageable only with a prepared local partner."
        : "Documentation burden looks more manageable, but entity-role clarity still matters."
  ];

  const summary = `${country.name} currently reads as ${readinessInterpretation}. The access question should be framed through importer criticality, holder dependency, representative structure, qualification burden, and product-linked official-source depth rather than generic regulatory abstraction.`;

  return {
    keyAccessBarriers: keyAccessBarriers.length ? keyAccessBarriers : ["No single dominant access barrier is visible yet, but official validation remains incomplete."],
    likelyRequiredEntityRoles,
    importerRequirements,
    registrationHolderRequirements,
    authorizedRepresentativeRequirements,
    localLegalEntityImplications,
    accessReadinessImplications,
    qualificationDocumentationBurden,
    importerRoleStrictness,
    registrationHolderDependency,
    authorizedRepresentativeDependency,
    localLegalEntityDependence,
    likelyBottleneckType: determineLikelyBottleneckType(country, registrySnapshot, qualificationDocumentationBurden),
    likelyImporterAuthorizationStructure,
    requiredPartnerCapabilities,
    capabilityRequirementReasons,
    readinessInterpretation,
    registryEvidenceCount: registrySnapshot.registryBackedEvidenceCount,
    officialSourceDepth,
    officialSourceQuality: registrySnapshot.officialSourceQuality,
    summary
  };
}

export function buildCountryAccessReadinessRollup(
  countries: CountryAnalysis[],
  buildRegistrySnapshot: (country: CountryAnalysis) => RegistryAuthorizationSnapshot
): CountryAccessReadinessRollup {
  const enriched = countries.map((country) => {
    const registrySnapshot = buildRegistrySnapshot(country);
    const octAccess = buildOctAccessIntelligence(country, registrySnapshot);
    return { country, registrySnapshot, octAccess };
  });

  return {
    strongerReadinessCountries: enriched
      .filter((item) => item.octAccess.readinessInterpretation === "access-feasible with strong local partner")
      .slice(0, 4)
      .map((item) => ({
        slug: item.country.slug,
        name: item.country.name,
        interpretation: item.octAccess.readinessInterpretation,
        bottleneck: item.octAccess.likelyBottleneckType
      })),
    accessBarrierBlockedCountries: enriched
      .filter((item) => item.octAccess.readinessInterpretation === "commercially promising but access-complex")
      .slice(0, 4)
      .map((item) => ({
        slug: item.country.slug,
        name: item.country.name,
        bottleneck: item.octAccess.likelyBottleneckType
      })),
    distributorCapabilityGapCountries: enriched
      .filter((item) => item.octAccess.requiredPartnerCapabilities.length >= 4)
      .slice(0, 4)
      .map((item) => ({
        slug: item.country.slug,
        name: item.country.name,
        capabilityGap: item.octAccess.requiredPartnerCapabilities.slice(0, 3).join(", ")
      })),
    weakOfficialSourceDepthCountries: enriched
      .filter((item) => item.octAccess.officialSourceDepth.gaps.length > 0)
      .slice(0, 4)
      .map((item) => ({
        slug: item.country.slug,
        name: item.country.name,
        gap: item.octAccess.officialSourceDepth.gaps[0] ?? "Official-source depth remains incomplete."
      })),
    unclearAccessStructureCountries: enriched
      .filter((item) => item.octAccess.readinessInterpretation === "access-readiness currently unclear")
      .slice(0, 4)
      .map((item) => ({
        slug: item.country.slug,
        name: item.country.name,
        blocker: item.octAccess.likelyBottleneckType
      }))
  };
}
