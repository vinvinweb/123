import { COVERAGE_THRESHOLDS } from "@/lib/candidate-coverage";
import type { CandidateCoverageSummary, CountryAnalysis, Distributor, DistributorCapabilityIntelligence, DistributorOfficialValidationSummary, ExportReport, OctAccessIntelligence, ReportTemplate } from "@/lib/types";

type ReportSection = ExportReport["sections"][number];

export function createDocumentMeta(template: ReportTemplate, preparedFrom: string): ExportReport["documentMeta"] {
  const packageLabelMap: Record<ReportTemplate, string> = {
    "country-detail": "Country intelligence document package",
    "distributor-detail": "Distributor intelligence document package",
    "working-set": "Filtered working-set document package",
    "operator-intelligence": "Operator intelligence document package",
    "gpt-context": "GPT context intelligence package"
  };

  return {
    packageLabel: packageLabelMap[template],
    deliverableState: "Structured preview package aligned to PDF / Word business report output",
    preparedFrom
  };
}

export function buildCountrySections(input: {
  country: CountryAnalysis;
  summary: {
    topSignals: string[];
    opportunities: string[];
    risks: string[];
    sparse: boolean;
  };
  supportBullets: string[];
  executiveSummary: string;
  coverage: CandidateCoverageSummary;
  octAccess: OctAccessIntelligence;
}): ReportSection[] {
  const { country, summary, supportBullets, executiveSummary, coverage, octAccess } = input;

  return [
    { eyebrow: "Section 01", title: "Executive Summary", body: executiveSummary },
    {
      eyebrow: "Section 02",
      title: "Current Market Entry Position",
      body: `${country.name} should currently be treated as a target-country entry question rather than a portfolio ranking exercise. The working conclusion is to evaluate ${country.recommendedEntryMode.toLowerCase()} with ${country.leadMotion.toLowerCase()} as the leading commercial motion, while keeping channel qualification and OCT access barriers visible.`,
      bullets: [
        `Recommended entry mode: ${country.recommendedEntryMode}`,
        `Lead motion: ${country.leadMotion}`,
        `Channel open state: ${country.channelOpenState}`,
        country.replacementWindowFlag ? "Replacement window: visible in current local analysis" : "Replacement window: not clearly visible yet"
      ]
    },
    {
      eyebrow: "Section 03",
      title: "OCT Access & Qualification",
      body: octAccess.summary,
      bullets: [
        ...octAccess.keyAccessBarriers,
        `Likely bottleneck type: ${octAccess.likelyBottleneckType}`,
        `Qualification / documentation burden: ${octAccess.qualificationDocumentationBurden}`
      ]
    },
    {
      eyebrow: "Section 04",
      title: "Official-source Support and Gaps",
      body: octAccess.officialSourceDepth.summary,
      bullets: [
        `Importer records: ${octAccess.officialSourceDepth.importerRecords.status} (${octAccess.officialSourceDepth.importerRecords.count})`,
        `Registration-holder records: ${octAccess.officialSourceDepth.registrationHolderRecords.status} (${octAccess.officialSourceDepth.registrationHolderRecords.count})`,
        `Authorized-representative records: ${octAccess.officialSourceDepth.authorizedRepresentativeRecords.status} (${octAccess.officialSourceDepth.authorizedRepresentativeRecords.count})`,
        `Local representation signals: ${octAccess.officialSourceDepth.localRepresentationSignals.status} (${octAccess.officialSourceDepth.localRepresentationSignals.count})`,
        `Qualification / documentation signals: ${octAccess.officialSourceDepth.qualificationDocumentationSignals.status} (${octAccess.officialSourceDepth.qualificationDocumentationSignals.count})`,
        `Product / brand-specific regulatory clues: ${octAccess.officialSourceDepth.productBrandSpecificRegulatoryClues.status} (${octAccess.officialSourceDepth.productBrandSpecificRegulatoryClues.count})`,
        `Official-source quality: ${octAccess.officialSourceQuality.summary}`,
        ...(octAccess.officialSourceDepth.gaps.length ? octAccess.officialSourceDepth.gaps : ["No major official-source gap is currently visible in the core access categories."])
      ]
    },
    {
      eyebrow: "Section 05",
      title: "Access-rule Depth",
      body: "These categories summarize how dependent the current country view appears to be on importer structure, registration ownership, local representation, and documentation burden.",
      bullets: [
        `Importer role strictness: ${octAccess.importerRoleStrictness}`,
        `Registration-holder dependency: ${octAccess.registrationHolderDependency}`,
        `Authorized representative dependency: ${octAccess.authorizedRepresentativeDependency}`,
        `Local legal entity dependence: ${octAccess.localLegalEntityDependence}`,
        `Documentation / qualification burden: ${octAccess.qualificationDocumentationBurden}`
      ]
    },
    {
      eyebrow: "Section 06",
      title: "Required Partner Capabilities",
      body: octAccess.likelyImporterAuthorizationStructure,
      bullets: [
        ...octAccess.requiredPartnerCapabilities.map((item) => `Required capability: ${item}`),
        ...octAccess.likelyRequiredEntityRoles.map((item) => `Likely required entity role: ${item}`),
        ...octAccess.capabilityRequirementReasons
      ]
    },
    {
      eyebrow: "Section 07",
      title: "Access-Readiness Interpretation",
      body: `Current target-country access interpretation is "${octAccess.readinessInterpretation}". This is structured intelligence for market-entry planning, not legal advice or final regulatory certainty.`,
      bullets: octAccess.accessReadinessImplications
    },
    {
      eyebrow: "Section 08",
      title: "Distributor Candidate Coverage",
      body: coverage.summary,
      bullets: [
        `Raw leads found: ${coverage.rawLeadsFound}`,
        `Relevant candidates retained: ${coverage.relevantCandidatesRetained}`,
        `Evidence-enriched candidates: ${coverage.evidenceEnrichedCandidates}`,
        `Scored candidates: ${coverage.scoredCandidates}`,
        `Viable candidates: ${coverage.viableCandidates}`,
        `Coverage status: ${coverage.coverageStatus}`,
        ...coverage.notes
      ]
    },
    {
      eyebrow: "Section 09",
      title: "Coverage Gap Explanation",
      body: "Current candidate coverage should be read together with the following gap explanations before treating the market as well covered.",
      bullets: coverage.notes
    },
    {
      eyebrow: "Section 10",
      title: "Public Web Evidence Summary",
      body: summary.topSignals[0] ?? "Public web evidence has not yet produced a strong country-level signal.",
      bullets: summary.topSignals.length ? summary.topSignals : ["Public web evidence remains sparse and should be refreshed before stronger claims are made."]
    },
    {
      eyebrow: "Section 11",
      title: "Key Opportunities",
      body: "Current opportunity themes combine local rule-based analysis with externally retrieved public web signals where available.",
      bullets: summary.opportunities.length ? summary.opportunities : ["No strong public opportunity signal is visible yet beyond local rule-based analysis."]
    },
    {
      eyebrow: "Section 12",
      title: "Key Risks",
      body: "These issues should remain visible in any target-country recommendation and executive review.",
      bullets: summary.risks.length ? summary.risks : ["Risk visibility remains limited because external support is still sparse."]
    },
    {
      eyebrow: "Section 13",
      title: "Evidence Support Status",
      body: "This section distinguishes local rule-based conclusions from areas with public web support and areas that still remain weakly supported.",
      bullets: supportBullets
    },
    {
      eyebrow: "Section 14",
      title: "Suggested Next Actions",
      body: `Advance ${country.name} with a ${country.leadMotion.toLowerCase()} emphasis while validating actual qualification requirements and access barriers through stronger public sources and distributor-level evidence.`,
      bullets: [
        `Validate ${country.recommendedEntryMode} against distributor and qualification evidence.`,
        "Confirm OCT education and access barriers before stronger executive commitment.",
        "Use distributor discovery next to test whether channel coverage is truly sufficient."
      ]
    }
  ];
}

export function buildDistributorSections(input: {
  distributor: Distributor;
  summary: {
    topSignals: string[];
    opportunities: string[];
    risks: string[];
    sparse: boolean;
  };
  supportBullets: string[];
  coverage: CandidateCoverageSummary;
  capabilityIntelligence: DistributorCapabilityIntelligence;
  officialValidation: DistributorOfficialValidationSummary;
}): ReportSection[] {
  const { distributor, summary, supportBullets, coverage, capabilityIntelligence, officialValidation } = input;

  return [
    { eyebrow: "Section 01", title: "Executive Summary", body: distributor.score.suggestedAction },
    {
      eyebrow: "Section 02",
      title: "Distributor Fit Snapshot",
      body: `${distributor.name} is currently assessed as ${distributor.score.tier} with score ${distributor.score.totalScore}. This remains a distributor fit view, not a final partnership recommendation.`,
      bullets: distributor.score.strengths
    },
    {
      eyebrow: "Section 03",
      title: "Candidate Coverage Status",
      body: coverage.summary,
      bullets: [
        `Raw leads found: ${coverage.rawLeadsFound}`,
        `Relevant candidates retained: ${coverage.relevantCandidatesRetained}`,
        `Evidence-enriched candidates: ${coverage.evidenceEnrichedCandidates}`,
        `Scored candidates: ${coverage.scoredCandidates}`,
        `Viable candidates: ${coverage.viableCandidates}`,
        `Coverage status: ${coverage.coverageStatus}`,
        ...coverage.notes
      ]
    },
    {
      eyebrow: "Section 04",
      title: "Organizational Maturity Signals",
      body: capabilityIntelligence.summary,
      bullets: capabilityIntelligence.organizationalMaturitySignals.length
        ? capabilityIntelligence.organizationalMaturitySignals
        : ["Organizational maturity remains thinly evidenced and should not be overstated."]
    },
    {
      eyebrow: "Section 05",
      title: "Brand / Partner History",
      body: "Brand-page, distributor-page, and authorization-related traces help indicate whether this company has visible partner history beyond a generic commercial profile.",
      bullets: capabilityIntelligence.brandPartnerSignals.length
        ? capabilityIntelligence.brandPartnerSignals
        : ["Brand and partner history remains weakly evidenced in currently retrieved sources."]
    },
    {
      eyebrow: "Section 06",
      title: "Capability Inference Summary",
      body: "The following capability inference is evidence-aware and conservative. It should guide qualification depth rather than imply hidden certainty.",
      bullets: [
        `Import capability: ${capabilityIntelligence.capabilityInference.importCapability}`,
        `Authorization support: ${capabilityIntelligence.capabilityInference.authorizationSupport}`,
        `Local representation: ${capabilityIntelligence.capabilityInference.localRepresentation}`,
        `Registry familiarity: ${capabilityIntelligence.capabilityInference.registryFamiliarity}`,
        `Hospital access: ${capabilityIntelligence.capabilityInference.hospitalAccess}`,
        `Training / education capability: ${capabilityIntelligence.capabilityInference.trainingEducationCapability}`,
        `Equipment support readiness: ${capabilityIntelligence.capabilityInference.equipmentSupportReadiness}`,
        `Commercial execution maturity: ${capabilityIntelligence.capabilityInference.commercialExecutionMaturity}`
      ]
    },
    {
      eyebrow: "Section 07",
      title: "Official Validation Mapping",
      body: officialValidation.summary,
      bullets: officialValidation.implications
    },
    {
      eyebrow: "Section 08",
      title: "Commercial Signal Summary",
      body: "Commercial-side signals help distinguish operationally deeper distributors from entities that are merely visible online.",
      bullets: capabilityIntelligence.commercialSignals.length
        ? capabilityIntelligence.commercialSignals
        : ["Commercial signals such as service footprint, projects, or event participation remain limited."]
    },
    {
      eyebrow: "Section 09",
      title: "Public Web Evidence Summary",
      body: summary.topSignals[0] ?? "Public web evidence is still limited for this distributor.",
      bullets: summary.topSignals.length ? summary.topSignals : ["Public web evidence remains sparse and should not be treated as sufficient partnership proof."]
    },
    {
      eyebrow: "Section 10",
      title: "Key Signals and Clues",
      body: "The following external clues currently stand out for partnership fit, authorization visibility, and clinical market presence.",
      bullets: summary.opportunities.length ? summary.opportunities : ["No strong partnership or authorization clue is visible yet."]
    },
    {
      eyebrow: "Section 11",
      title: "Risks / Ambiguities",
      body: "The following ambiguity and risk indicators should be reviewed before stronger commitment.",
      bullets: summary.risks.length ? summary.risks : distributor.score.risks
    },
    {
      eyebrow: "Section 12",
      title: "Evidence Support Status",
      body: "Support mapping shows where public web evidence reinforces, weakly supports, or does not yet support the current distributor view.",
      bullets: supportBullets
    },
    {
      eyebrow: "Section 13",
      title: "Suggested Next Actions",
      body: distributor.score.suggestedAction,
      bullets: [
        ...distributor.score.risks,
        coverage.viableCandidates < COVERAGE_THRESHOLDS.targetMinViable ? "Expand candidate discovery because current viable option coverage is still below the target range for robust country-level decision support." : "Proceed with deeper qualification because candidate coverage is already within a usable decision range."
      ]
    }
  ];
}

export function buildWorkingSetSections(input: {
  countriesCount: number;
  distributorsCount: number;
  strongestBullets: string[];
  weakestBullets: string[];
  replacementBullets: string[];
  riskBullets: string[];
  coverage?: CandidateCoverageSummary;
  gptPrompt?: string;
  gptMode?: string;
}): ReportSection[] {
  const sections: ReportSection[] = [
    {
      eyebrow: "Section 01",
      title: "Portfolio Overview",
      body: `Current report scope contains ${input.countriesCount} countries and ${input.distributorsCount} distributors after applying the active context filters.`,
      bullets: input.gptPrompt
        ? [
            `GPT mode: ${input.gptMode ?? "unspecified"}`,
            `Prompt context: ${input.gptPrompt}`
          ]
        : undefined
    },
    {
      eyebrow: "Section 02",
      title: "Strongest Public Web Support",
      body: "These entities currently show the strongest external support within the selected scope.",
      bullets: input.strongestBullets.length ? input.strongestBullets : ["No strongly supported public web entity is visible yet in the current scope."]
    }
  ];

  if (input.coverage) {
    sections.push({
      eyebrow: "Section 03",
      title: "Candidate Coverage Status",
      body: input.coverage.summary,
      bullets: [
        `Raw leads found: ${input.coverage.rawLeadsFound}`,
        `Relevant candidates retained: ${input.coverage.relevantCandidatesRetained}`,
        `Evidence-enriched candidates: ${input.coverage.evidenceEnrichedCandidates}`,
        `Scored candidates: ${input.coverage.scoredCandidates}`,
        `Viable candidates: ${input.coverage.viableCandidates}`,
        `Coverage status: ${input.coverage.coverageStatus}`,
        ...input.coverage.notes
      ]
    });
    sections.push({
      eyebrow: "Section 04",
      title: "Coverage Gap Explanation",
      body: "Coverage remains a moving discovery target. The following items explain why the current working set is still narrow or why more expansion is still warranted.",
      bullets: input.coverage.notes
    });
  }

  sections.push(
    {
      eyebrow: input.coverage ? "Section 05" : "Section 03",
      title: "Sparse Evidence Watchlist",
      body: "These entities still need stronger verification before heavier reliance.",
      bullets: input.weakestBullets.length ? input.weakestBullets : ["No sparse-evidence watchlist item is visible in the current scope."]
    },
    {
      eyebrow: input.coverage ? "Section 06" : "Section 04",
      title: "Replacement Opportunity Visibility",
      body: "Replacement visibility remains a strategic signal, but should only be trusted where evidence coverage is usable.",
      bullets: input.replacementBullets.length ? input.replacementBullets : ["No visible replacement opportunity signal is currently supported in the selected scope."]
    },
    {
      eyebrow: input.coverage ? "Section 07" : "Section 05",
      title: "Risk / Ambiguity Signals",
      body: "These items contain the most visible ambiguity, weak support, or selective-access warnings.",
      bullets: input.riskBullets.length ? input.riskBullets : ["No material ambiguity signal is visible beyond existing weak-support warnings."]
    },
    {
      eyebrow: input.coverage ? "Section 08" : "Section 06",
      title: "Recommended Next Moves",
      body: "Recommended next moves should start from strongest-supported entities while explicitly flagging sparse-evidence areas.",
      bullets: [
        "Deepen public web evidence collection where support is still weak.",
        "Use GPT context analysis for ambiguity or replacement-timing questions.",
        "Keep local seeded / rule-based analysis and public web evidence visibly separate in decision reviews."
      ]
    }
  );

  return sections;
}
