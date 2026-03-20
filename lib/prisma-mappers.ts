import type { Country, CountryScore, Distributor as PrismaDistributor, DistributorScore as PrismaDistributorScore, EvidenceItem as PrismaEvidenceItem, Contact as PrismaContact, GPTQuery as PrismaGPTQuery } from "@prisma/client";
import type { Contact, CountryAnalysis, Distributor, EvidenceItem, GptQuery, RefreshDeltaSummary } from "@/lib/types";

type CountryWithRelations = Country & {
  score: CountryScore | null;
  evidenceItems: PrismaEvidenceItem[];
};

type DistributorWithRelations = PrismaDistributor & {
  country: Country;
  evidenceItems: PrismaEvidenceItem[];
  contacts: PrismaContact[];
  score: PrismaDistributorScore | null;
};

export function mapEvidenceItem(item: PrismaEvidenceItem): EvidenceItem {
  return {
    id: item.id,
    sourceName: item.sourceName,
    sourceType: item.sourceType,
    url: item.url,
    summary: item.summary,
    date: item.sourceDate?.toISOString() ?? new Date().toISOString(),
    grade: item.grade,
    confidence: item.confidence
  };
}

export function mapCountry(country: CountryWithRelations): CountryAnalysis {
  const score = country.score;

  return {
    id: country.id,
    slug: country.slug,
    name: country.name,
    region: country.region,
    productFocus: country.productFocus,
    marketObjective: country.marketObjective,
    overallScore: country.overallScore,
    priorityTier: country.priorityTier as CountryAnalysis["priorityTier"],
    recommendedEntryMode: country.recommendedEntryMode as CountryAnalysis["recommendedEntryMode"],
    replacementWindowFlag: country.replacementWindowFlag,
    leadMotion: country.leadMotion as CountryAnalysis["leadMotion"],
    channelOpenState: country.channelOpenState as CountryAnalysis["channelOpenState"],
    executiveSummary: country.executiveSummary,
    publicWebRefreshedAt: country.publicWebRefreshedAt?.toISOString(),
    lastRefreshDelta: (country.lastRefreshDelta as RefreshDeltaSummary | null) ?? undefined,
    scoreBreakdown: {
      clinicalDemand: score?.clinicalDemand ?? 0,
      octEducationReadiness: score?.octEducationReadiness ?? 0,
      marketAccessibility: score?.marketAccessibility ?? 0,
      paymentReimbursement: score?.paymentReimbursement ?? 0,
      competitiveIntensityWindow: score?.competitiveIntensityWindow ?? 0,
      channelAvailability: score?.channelAvailability ?? 0,
      strategicFit: score?.strategicFit ?? 0,
      geopoliticalComplianceRisk: score?.geopoliticalComplianceRisk ?? 0
    },
    evidence: country.evidenceItems.map(mapEvidenceItem)
  };
}

export function mapContact(contact: PrismaContact): Contact {
  return {
    id: contact.id,
    name: contact.name,
    title: contact.title,
    department: contact.department,
    email: contact.email ?? undefined,
    linkedinUrl: contact.linkedinUrl ?? undefined,
    contactType: contact.contactType,
    confidence: contact.confidence
  };
}

export function mapDistributor(distributor: DistributorWithRelations): Distributor {
  return {
    id: distributor.id,
    slug: distributor.slug,
    countrySlug: distributor.country.slug,
    countryName: distributor.country.name,
    name: distributor.name,
    city: distributor.city,
    coverage: distributor.coverage,
    relevance: distributor.relevanceSummary,
    portfolioSummary: distributor.portfolioSummary,
    serviceSummary: distributor.serviceSummary,
    decisionStructure: distributor.decisionStructure,
    confidence: distributor.confidence,
    replacementWindowFlag: distributor.replacementWindowFlag,
    publicWebRefreshedAt: distributor.publicWebRefreshedAt?.toISOString(),
    lastRefreshDelta: (distributor.lastRefreshDelta as RefreshDeltaSummary | null) ?? undefined,
    evidence: distributor.evidenceItems.map(mapEvidenceItem),
    contacts: distributor.contacts.map(mapContact),
    score: {
      totalScore: distributor.score?.totalScore ?? 0,
      tier: (distributor.score?.tier ?? "D / Low Priority") as Distributor["score"]["tier"],
      confidence: distributor.score?.confidence ?? 0,
      knockout: distributor.knockout,
      breakdown: {
        channelFit: distributor.score?.channelFit ?? 0,
        portfolioFit: distributor.score?.portfolioFit ?? 0,
        clinicalAccess: distributor.score?.clinicalAccess ?? 0,
        commercialExecution: distributor.score?.commercialExecution ?? 0,
        regulatoryImportReadiness: distributor.score?.regulatoryImportReadiness ?? 0,
        serviceApplicationSupport: distributor.score?.serviceApplicationSupport ?? 0,
        strategicAlignment: distributor.score?.strategicAlignment ?? 0,
        decisionAccess: distributor.score?.decisionAccess ?? 0
      },
      strengths: Array.isArray(distributor.score?.topStrengths) ? (distributor.score?.topStrengths as string[]) : [],
      risks: Array.isArray(distributor.score?.topRisks) ? (distributor.score?.topRisks as string[]) : [],
      suggestedAction: distributor.score?.suggestedAction ?? "Validate additional evidence before action."
    }
  };
}

export function mapGptQuery(query: PrismaGPTQuery): GptQuery {
  const answer = query.answer as GptQuery["answer"];
  return {
    id: query.id,
    mode: query.mode,
    prompt: query.prompt,
    answer,
    confidence: query.confidence
  };
}
