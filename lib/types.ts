export type EvidenceGrade = "A" | "B" | "C" | "D";
export type QueryMode = "GENERAL" | "CONTEXT" | "ACTION";
export type AppMode = "execution" | "operator";
export type DecisionStateType = "shortlist" | "watch" | "exclude";
export type DecisionEntityType = "country" | "distributor";

export type DecisionStateRecord = {
  entityType: DecisionEntityType;
  entitySlug: string;
  state: DecisionStateType;
  note?: string;
  updatedAt: string;
};

export type SavedViewPageType = "countries" | "distributors" | "operator";

export type SavedView = {
  id: string;
  title: string;
  note?: string;
  pageType: SavedViewPageType;
  href: string;
  context: Record<string, string>;
  createdAt: string;
  updatedAt: string;
};

export type RecentReportItem = {
  id: string;
  title: string;
  href: string;
  generatedAt: string;
};

export type RecentlyUpdatedIntelligenceItem = {
  label: string;
  href: string;
  updatedAt: string;
  detail: string;
};

export type PersistenceStatusSummary = {
  databaseAvailable: boolean;
  decisionStateStore: "database" | "temporary fallback";
  savedViewStore: "database" | "unavailable";
  reportStore: "database" | "fallback";
  refreshDeltaStore: "database-backed saved evidence" | "saved/mock fallback";
  recentActivityStore: "browser-local";
  summary: string;
};

export type ProductStateTone = "stable" | "degraded" | "local";

export type ProductStateDescriptor = {
  label: string;
  value: string;
  tone: ProductStateTone;
  note: string;
};

export type EvidenceItem = {
  id: string;
  sourceName: string;
  sourceType: string;
  url: string;
  summary: string;
  date: string;
  grade: EvidenceGrade;
  confidence: number;
};

export type CapabilityInferenceStatus = "supported" | "partially supported" | "weakly supported" | "not evidenced";

export type DistributorCapabilityInference = {
  importCapability: CapabilityInferenceStatus;
  authorizationSupport: CapabilityInferenceStatus;
  localRepresentation: CapabilityInferenceStatus;
  registryFamiliarity: CapabilityInferenceStatus;
  hospitalAccess: CapabilityInferenceStatus;
  trainingEducationCapability: CapabilityInferenceStatus;
  equipmentSupportReadiness: CapabilityInferenceStatus;
  commercialExecutionMaturity: CapabilityInferenceStatus;
};

export type DistributorCapabilityIntelligence = {
  companyPageSignals: string[];
  linkedinSignals: string[];
  brandPartnerSignals: string[];
  commercialSignals: string[];
  organizationalMaturitySignals: string[];
  capabilityInference: DistributorCapabilityInference;
  topImplications: string[];
  sparse: boolean;
  summary: string;
};

export type ExternalEvidenceState = "ready" | "missing_config" | "error" | "idle";

export type ExternalEvidenceResult = {
  state: ExternalEvidenceState;
  configured: boolean;
  sourceLabel: string;
  message: string;
  items: EvidenceItem[];
  updatedAt?: string;
  lastRefreshedAt?: string;
  changeSummary?: RefreshDeltaSummary;
};

export type CountryScoreBreakdown = {
  clinicalDemand: number;
  octEducationReadiness: number;
  marketAccessibility: number;
  paymentReimbursement: number;
  competitiveIntensityWindow: number;
  channelAvailability: number;
  strategicFit: number;
  geopoliticalComplianceRisk: number;
};

export type CountryAnalysis = {
  id: string;
  slug: string;
  name: string;
  region: string;
  productFocus: string;
  marketObjective: string;
  overallScore: number;
  priorityTier: "Tier 1" | "Tier 2" | "Tier 3" | "Tier 4";
  recommendedEntryMode:
    | "Single Exclusive Distributor"
    | "Regional / Multi-Partner Model"
    | "Direct KOL + Distributor Hybrid"
    | "Project / Tender-led Entry";
  replacementWindowFlag: boolean;
  leadMotion: "Clinical Education" | "Commercial Execution";
  channelOpenState: "Open" | "Selective" | "Crowded";
  executiveSummary: string;
  publicWebRefreshedAt?: string;
  lastRefreshDelta?: RefreshDeltaSummary;
  decisionState?: DecisionStateRecord;
  scoreBreakdown: CountryScoreBreakdown;
  evidence: EvidenceItem[];
};

export type CountryAnalysisInput = {
  countryName: string;
  productFocus: string;
  marketObjective: string;
};

export type DistributorScoreBreakdown = {
  channelFit: number;
  portfolioFit: number;
  clinicalAccess: number;
  commercialExecution: number;
  regulatoryImportReadiness: number;
  serviceApplicationSupport: number;
  strategicAlignment: number;
  decisionAccess: number;
};

export type Contact = {
  id: string;
  name: string;
  title: string;
  department: string;
  email?: string;
  linkedinUrl?: string;
  contactType: string;
  confidence: number;
};

export type DistributorScore = {
  totalScore: number;
  tier: "A / Priority Target" | "B / Qualified Target" | "C / Conditional Target" | "D / Low Priority";
  confidence: number;
  knockout: boolean;
  breakdown: DistributorScoreBreakdown;
  strengths: string[];
  risks: string[];
  suggestedAction: string;
};

export type Distributor = {
  id: string;
  slug: string;
  countrySlug: string;
  countryName: string;
  name: string;
  city: string;
  coverage: string;
  relevance: string;
  portfolioSummary: string;
  serviceSummary: string;
  decisionStructure: string;
  confidence: number;
  replacementWindowFlag: boolean;
  publicWebRefreshedAt?: string;
  lastRefreshDelta?: RefreshDeltaSummary;
  canonicalCompany?: CanonicalCompany;
  decisionState?: DecisionStateRecord;
  evidence: EvidenceItem[];
  contacts: Contact[];
  score: DistributorScore;
};

export type CandidateCoverageStatus = "strong" | "moderate" | "limited" | "insufficient";

export type CandidateCoverageSummary = {
  rawLeadsFound: number;
  canonicalEntities: number;
  relevantCandidatesRetained: number;
  evidenceEnrichedCandidates: number;
  scoredCandidates: number;
  viableCandidates: number;
  coverageStatus: CandidateCoverageStatus;
  targetRangeLabel: string;
  summary: string;
  notes: string[];
};

export type CanonicalMatchConfidence =
  | "strong canonical match"
  | "likely match"
  | "possible match"
  | "unresolved";

export type CanonicalCompany = {
  canonicalId: string;
  canonicalCompanyName: string;
  aliases: string[];
  websites: string[];
  linkedinUrls: string[];
  countryJurisdiction: string;
  sourceFamilyReferences: string[];
  relatedEvidenceIds: string[];
  registryAuthorizationLinks: string[];
  canonicalMatchConfidence: CanonicalMatchConfidence;
  matchedSourceNames: string[];
};

export type SourceFamily =
  | "public web search"
  | "company website"
  | "LinkedIn"
  | "official registry / importer / authorization"
  | "brand / distributor pages"
  | "congress / association / training"
  | "tender / procurement"
  | "other public web";

export type SourceContribution = {
  sourceFamily: SourceFamily;
  rawLeadCount: number;
  enrichedCandidateCount: number;
};

export type SourceConnectorFamily =
  | "public web search"
  | "company website deep"
  | "LinkedIn enrichment"
  | "official registry / importer"
  | "authorization-holder"
  | "local representation"
  | "qualification / documentation"
  | "brand / distributor pages"
  | "congress / association / training"
  | "tender / procurement"
  | "other public web";

export type SourceConnectorState =
  | "available"
  | "connected"
  | "sparse"
  | "unavailable"
  | "not yet implemented";

export type SourceConnectorSummary = {
  family: SourceConnectorFamily;
  state: SourceConnectorState;
  rawLeadCount: number;
  enrichedCandidateCount: number;
  evidenceQualityLabel: "high" | "moderate" | "emerging" | "limited";
  note: string;
};

export type SourceCoverageSummary = {
  sourceFamiliesUsed: SourceFamily[];
  contributions: SourceContribution[];
  connectors: SourceConnectorSummary[];
  connectorGaps: string[];
  sourceGaps: string[];
  summary: string;
};

export type RegistryRoleType =
  | "importer"
  | "registration holder"
  | "authorized representative"
  | "local legal entity"
  | "distributor with import capability"
  | "authorization-related partner";

export type RegistryReadinessStatus =
  | "strong registry-backed readiness"
  | "partial registry-backed readiness"
  | "weak registry-backed readiness"
  | "no meaningful official validation found";

export type OfficialSourceCategory =
  | "importer records"
  | "registration-holder records"
  | "authorized-representative records"
  | "local legal entity / local representative signals"
  | "qualification / documentation requirement signals"
  | "product / brand-specific regulatory clues";

export type OfficialSignalStrength = "strong" | "moderate" | "weak";
export type OfficialSourceSpecificity = "official-source-specific" | "semi-specific" | "broad clue";
export type OfficialSourceFreshness = "fresh" | "recent" | "aging" | "stale" | "undated";
export type OfficialDeviceAccessRelevance = "high" | "medium" | "low";
export type ProductBrandLinkageConfidence = "high" | "medium" | "low";

export type RegistryAuthorizationSignal = {
  entityName: string;
  roleType: RegistryRoleType;
  countryJurisdiction: string;
  officialCategory: OfficialSourceCategory;
  sourceFamily: SourceFamily | "official registry / importer / authorization";
  sourceLink: string;
  evidenceDate: string;
  confidence: number;
  signalStrength: OfficialSignalStrength;
  sourceSpecificity: OfficialSourceSpecificity;
  freshness: OfficialSourceFreshness;
  accessRelevance: OfficialDeviceAccessRelevance;
  productBrandLinkageConfidence: ProductBrandLinkageConfidence;
  relatedProductBrand?: string;
};

export type OfficialSourceDepthDetail = {
  count: number;
  status: OfficialSourceDepthStatus;
  qualitySummary: string;
};

export type OfficialSourceQualitySummary = {
  signalStrength: OfficialSignalStrength;
  sourceSpecificity: OfficialSourceSpecificity;
  freshness: OfficialSourceFreshness;
  accessRelevance: OfficialDeviceAccessRelevance;
  productBrandLinkageConfidence: ProductBrandLinkageConfidence;
  summary: string;
};

export type RegistryAuthorizationSnapshot = {
  signals: RegistryAuthorizationSignal[];
  officialEntitiesFound: number;
  importerCapableSignals: number;
  authorizationHolderClues: number;
  localRepresentationClues: number;
  qualificationDocumentationClues: number;
  productBrandSpecificClues: number;
  registryBackedEvidenceCount: number;
  readinessStatus: RegistryReadinessStatus;
  officialSourceQuality: OfficialSourceQualitySummary;
  summary: string;
  implications: string[];
  officialSourceGaps: string[];
};

export type OctAccessReadinessInterpretation =
  | "commercially promising but access-complex"
  | "access-feasible with strong local partner"
  | "access-feasible but evidence still weak"
  | "access-readiness currently unclear";

export type OctAccessDocumentationBurden = "high" | "moderate" | "manageable";
export type AccessRuleStrictness = "high" | "moderate" | "lower";
export type OfficialSourceDepthStatus = "covered" | "partial" | "sparse";

export type OctOfficialSourceDepth = {
  importerRecords: OfficialSourceDepthDetail;
  registrationHolderRecords: OfficialSourceDepthDetail;
  authorizedRepresentativeRecords: OfficialSourceDepthDetail;
  localRepresentationSignals: OfficialSourceDepthDetail;
  qualificationDocumentationSignals: OfficialSourceDepthDetail;
  productBrandSpecificRegulatoryClues: OfficialSourceDepthDetail;
  otherPublicWebSupport: OfficialSourceDepthDetail;
  summary: string;
  gaps: string[];
};

export type DistributorOfficialValidationInterpretation =
  | "commercial-strong + official-strong"
  | "commercial-strong + official-weak"
  | "official-strong + commercial-unclear"
  | "insufficient official validation";

export type DistributorOfficialValidationSummary = {
  interpretation: DistributorOfficialValidationInterpretation;
  summary: string;
  implications: string[];
};

export type OctAccessIntelligence = {
  keyAccessBarriers: string[];
  likelyRequiredEntityRoles: string[];
  importerRequirements: string[];
  registrationHolderRequirements: string[];
  authorizedRepresentativeRequirements: string[];
  localLegalEntityImplications: string[];
  accessReadinessImplications: string[];
  qualificationDocumentationBurden: OctAccessDocumentationBurden;
  importerRoleStrictness: AccessRuleStrictness;
  registrationHolderDependency: AccessRuleStrictness;
  authorizedRepresentativeDependency: AccessRuleStrictness;
  localLegalEntityDependence: AccessRuleStrictness;
  likelyBottleneckType: string;
  likelyImporterAuthorizationStructure: string;
  requiredPartnerCapabilities: string[];
  capabilityRequirementReasons: string[];
  readinessInterpretation: OctAccessReadinessInterpretation;
  registryEvidenceCount: number;
  officialSourceDepth: OctOfficialSourceDepth;
  officialSourceQuality: OfficialSourceQualitySummary;
  summary: string;
};

export type CountryAccessReadinessRollup = {
  strongerReadinessCountries: Array<{ slug: string; name: string; interpretation: OctAccessReadinessInterpretation; bottleneck: string }>;
  accessBarrierBlockedCountries: Array<{ slug: string; name: string; bottleneck: string }>;
  distributorCapabilityGapCountries: Array<{ slug: string; name: string; capabilityGap: string }>;
  weakOfficialSourceDepthCountries: Array<{ slug: string; name: string; gap: string }>;
  unclearAccessStructureCountries: Array<{ slug: string; name: string; blocker: string }>;
};

export type RefreshReevaluationStatus =
  | "strengthens current conclusions"
  | "weakens current conclusions"
  | "leaves conclusions largely unchanged"
  | "suggests more enrichment is needed";

export type RefreshDeltaSummary = {
  previousRefreshedAt?: string;
  currentRefreshedAt?: string;
  newEvidenceItemsFound: number;
  removedOrStaleEvidence: string[];
  changedSourceCoverage: string[];
  changedFreshnessState?: string;
  newSupportingSignals: string[];
  newRiskSignals: string[];
  validationSupportChange?: string;
  reevaluationStatus: RefreshReevaluationStatus;
  reevaluationSummary: string;
  nextEnrichmentRecommendations: string[];
};

export type DistributorLead = {
  id: string;
  normalizedCompanyName: string;
  aliases: string[];
  sourceCount: number;
  sourceTypes: string[];
  enrichmentReadiness: "ready" | "partial" | "early";
  evaluationReadiness: "ready" | "partial" | "not_ready";
  matchedDistributorSlug?: string;
  canonicalCompany?: CanonicalCompany;
};

export type DiscoveryIteration = {
  currentDiscoveryPass: number;
  sourceTypesUsed: string[];
  rawLeadsFound: number;
  dedupedLeads: number;
  relevantCandidates: number;
  enrichedCandidates: number;
  scoredCandidates: number;
  viableCandidates: number;
  coverageGaps: string[];
  nextExpansionActions: string[];
  sourceCoverage: SourceCoverageSummary;
};

export type ExternalDistributorCandidate = {
  id: string;
  name: string;
  countryName: string;
  summary: string;
  evidence: EvidenceItem[];
  matchedDistributorSlug?: string;
  canonicalCompany?: CanonicalCompany;
};

export type GptQuery = {
  id: string;
  mode: QueryMode;
  prompt: string;
  answer: {
    executiveSummary: string;
    evidenceBasedAnswer: string;
    recommendedAction: string;
    cautionNotes: string[];
  };
  confidence: number;
};

export type ReportTemplate =
  | "country-detail"
  | "distributor-detail"
  | "working-set"
  | "operator-intelligence"
  | "gpt-context";

export type ExportReport = {
  id: string;
  title: string;
  createdAt: string;
  type: "country" | "distributor" | "operator";
  template: ReportTemplate;
  summary: string;
  documentMeta: {
    packageLabel: string;
    deliverableState: string;
    preparedFrom: string;
  };
  scope: {
    reportType: string;
    scopeLabel: string;
    activeFilters: string[];
    localCoverage: string;
    publicWebCoverage: string;
    generatedAt: string;
    dataBoundaries: string[];
  };
  sections: Array<{
    eyebrow?: string;
    title: string;
    body: string;
    bullets?: string[];
  }>;
  appendix?: Array<{
    title: string;
    items: Array<{
      sourceName: string;
      sourceType: string;
      sourceFamily?: string;
      summary: string;
      url: string;
      date: string;
      confidence?: number;
    }>;
  }>;
  payload: Record<string, unknown>;
};

export type CountryAnalysisMutationResult = {
  analysis: CountryAnalysis;
  reusedExisting: boolean;
  persisted: boolean;
  mockMode: boolean;
};

export type DistributorSearchResult = {
  total: number;
  items: Distributor[];
  searchMode?: "local" | "external";
  configured?: boolean;
  note?: string;
  externalCandidates?: ExternalDistributorCandidate[];
  coverage?: CandidateCoverageSummary;
  leads?: DistributorLead[];
  discoveryIteration?: DiscoveryIteration;
};

export type ReportExportResult = {
  report: ExportReport;
  persisted: boolean;
  mockMode: boolean;
};

export type ApiSuccessResponse<T> = {
  ok: true;
  data: T;
};

export type ApiErrorResponse = {
  ok: false;
  error: {
    message: string;
    details?: unknown;
  };
};
