import type { Prisma, QueryMode } from "@prisma/client";
import { buildDistributorCoverageSummary, buildExternalCandidateCoverageSummary } from "@/lib/candidate-coverage";
import { buildDiscoveryIteration, buildDistributorLeadsFromDistributors, buildDistributorLeadsFromExternalCandidates } from "@/lib/discovery-iteration";
import { attachCanonicalCompaniesToLeads, resolveCanonicalCompaniesForDistributors, resolveCanonicalCompaniesForExternalCandidates } from "@/lib/entity-resolution";
import { prisma } from "@/lib/prisma";
import { buildRefreshDeltaSummary } from "@/lib/refresh-delta";
import { getCountryAnalyses, getCountryBySlug, getDistributorBySlug, getDistributorsByCountry, getExportReport, getGptQueryHistory, searchDistributors } from "@/lib/mock-data";
import { buildExternalMissingConfigResult, discoverExternalDistributorCandidates, fetchCountryPublicWebEvidence, fetchDistributorPublicWebEvidence, isExternalSearchConfigured, isPublicWebEvidence } from "@/lib/external-intelligence";
import { runOpenAIPlaceholder, runOpenAIQuery } from "@/lib/openai";
import { mapCountry, mapDistributor, mapGptQuery } from "@/lib/prisma-mappers";
import { buildCountryReport, buildDistributorReport, buildOperatorReport, type ReportContextParams } from "@/lib/reporting";
import { buildCountryIntakeAnalysis } from "@/lib/scoring/country";
import { generateNextBestAction } from "@/lib/scoring/next-best-action";
import { slugify } from "@/lib/utils";
import type { AppMode, CountryAnalysis, CountryAnalysisInput, CountryAnalysisMutationResult, DecisionEntityType, DecisionStateRecord, DecisionStateType, Distributor, ExternalEvidenceResult, GptQuery, PersistenceStatusSummary, RecentReportItem, RecentlyUpdatedIntelligenceItem, ReportExportResult, SavedView, SavedViewPageType } from "@/lib/types";

type PrismaDecisionState = {
  entityType: "COUNTRY" | "DISTRIBUTOR";
  entitySlug: string;
  state: "SHORTLIST" | "WATCH" | "EXCLUDE";
  note: string | null;
  updatedAt: Date;
};

export class ProductDataError extends Error {
  code: "REPORT_SOURCE_NOT_FOUND" | "REPORT_CONTEXT_INVALID" | "EXPORT_RENDER_FAILED";

  constructor(code: "REPORT_SOURCE_NOT_FOUND" | "REPORT_CONTEXT_INVALID" | "EXPORT_RENDER_FAILED", message: string) {
    super(message);
    this.code = code;
  }
}

function mapDecisionState(record: PrismaDecisionState): DecisionStateRecord {
  return {
    entityType: record.entityType.toLowerCase() as DecisionEntityType,
    entitySlug: record.entitySlug,
    state: record.state.toLowerCase() as DecisionStateType,
    note: record.note ?? undefined,
    updatedAt: record.updatedAt.toISOString()
  };
}

async function getDecisionStateMap() {
  return withFallback(async () => {
    const states = await prisma.decisionState.findMany({
      orderBy: {
        updatedAt: "desc"
      }
    });

    return new Map(states.map((item) => [`${item.entityType.toLowerCase()}:${item.entitySlug}`, mapDecisionState(item)]));
  }, async () => new Map<string, DecisionStateRecord>());
}

async function attachCountryDecisionStates(countries: CountryAnalysis[]) {
  const stateMap = await getDecisionStateMap();
  return countries.map((country) => ({
    ...country,
    decisionState: stateMap.get(`country:${country.slug}`)
  }));
}

async function attachDistributorDecisionStates(distributors: Distributor[]) {
  const stateMap = await getDecisionStateMap();
  return distributors.map((distributor) => ({
    ...distributor,
    decisionState: stateMap.get(`distributor:${distributor.slug}`)
  }));
}

export async function updateDecisionState(
  entityType: DecisionEntityType,
  entitySlug: string,
  state: DecisionStateType,
  note?: string
): Promise<DecisionStateRecord | undefined> {
  if (!(await canUseDatabase())) return undefined;

  try {
    const saved = await prisma.decisionState.upsert({
      where: {
        entityType_entitySlug: {
          entityType: entityType.toUpperCase() as "COUNTRY" | "DISTRIBUTOR",
          entitySlug
        }
      },
      update: {
        state: state.toUpperCase() as "SHORTLIST" | "WATCH" | "EXCLUDE",
        note: note?.trim() ? note.trim() : null
      },
      create: {
        entityType: entityType.toUpperCase() as "COUNTRY" | "DISTRIBUTOR",
        entitySlug,
        state: state.toUpperCase() as "SHORTLIST" | "WATCH" | "EXCLUDE",
        note: note?.trim() ? note.trim() : null
      }
    });

    return mapDecisionState(saved);
  } catch {
    return undefined;
  }
}

export async function createSavedView(input: {
  title: string;
  note?: string;
  pageType: SavedViewPageType;
  href: string;
  context: Record<string, string>;
}): Promise<SavedView | undefined> {
  if (!(await canUseDatabase())) return undefined;

  try {
    const saved = await prisma.savedView.create({
      data: {
        title: input.title.trim(),
        note: input.note?.trim() ? input.note.trim() : null,
        pageType: input.pageType,
        href: input.href,
        context: input.context as Prisma.InputJsonValue
      }
    });

    return {
      id: saved.id,
      title: saved.title,
      note: saved.note ?? undefined,
      pageType: saved.pageType as SavedViewPageType,
      href: saved.href,
      context: (saved.context as Record<string, string> | null) ?? {},
      createdAt: saved.createdAt.toISOString(),
      updatedAt: saved.updatedAt.toISOString()
    };
  } catch {
    return undefined;
  }
}

export async function listSavedViews(): Promise<SavedView[]> {
  return withFallback(async () => {
    const views = await prisma.savedView.findMany({
      orderBy: {
        updatedAt: "desc"
      },
      take: 12
    });

    return views.map((saved) => ({
      id: saved.id,
      title: saved.title,
      note: saved.note ?? undefined,
      pageType: saved.pageType as SavedViewPageType,
      href: saved.href,
      context: (saved.context as Record<string, string> | null) ?? {},
      createdAt: saved.createdAt.toISOString(),
      updatedAt: saved.updatedAt.toISOString()
    }));
  }, () => []);
}

export async function listRecentReports(): Promise<RecentReportItem[]> {
  return withFallback(async () => {
    const reports = await prisma.report.findMany({
      include: {
        country: true,
        distributor: true
      },
      orderBy: {
        generatedAt: "desc"
      },
      take: 8
    });

    return reports.map((report) => ({
      id: report.id,
      title: report.title,
      href:
        report.type === "COUNTRY" && report.country?.slug
          ? `/reports?type=country&id=${report.country.slug}`
          : report.type === "DISTRIBUTOR" && report.distributor?.slug
            ? `/reports?type=distributor&id=${report.distributor.slug}`
            : "/reports?type=operator",
      generatedAt: report.generatedAt.toISOString()
    }));
  }, () => []);
}

export async function listRecentlyUpdatedIntelligence(): Promise<RecentlyUpdatedIntelligenceItem[]> {
  const [countries, distributors] = await Promise.all([listCountries(), listAllDistributors()]);

  return [
    ...countries
      .filter((item) => item.publicWebRefreshedAt)
      .map((item) => ({
        label: item.name,
        href: `/countries/${item.slug}`,
        updatedAt: item.publicWebRefreshedAt as string,
        detail: item.lastRefreshDelta?.reevaluationSummary ?? "Country evidence was refreshed."
      })),
    ...distributors
      .filter((item) => item.publicWebRefreshedAt)
      .map((item) => ({
        label: item.name,
        href: `/distributors/${item.slug}`,
        updatedAt: item.publicWebRefreshedAt as string,
        detail: item.lastRefreshDelta?.reevaluationSummary ?? "Distributor evidence was refreshed."
      }))
  ]
    .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
    .slice(0, 8);
}

async function canUseDatabase(): Promise<boolean> {
  const now = Date.now();
  if (databaseHealthCache && now - databaseHealthCache.checkedAt < 15000) {
    return databaseHealthCache.available;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseHealthCache = { available: true, checkedAt: now };
    return true;
  } catch {
    databaseHealthCache = { available: false, checkedAt: now };
    return false;
  }
}

let databaseHealthCache: { available: boolean; checkedAt: number } | null = null;

async function withFallback<T>(databaseAction: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  try {
    if (!(await canUseDatabase())) {
      return await fallback();
    }

    return await databaseAction();
  } catch {
    return await fallback();
  }
}

export async function getPersistenceStatusSummary(): Promise<PersistenceStatusSummary> {
  const databaseAvailable = await canUseDatabase();

  return {
    databaseAvailable,
    decisionStateStore: databaseAvailable ? "database" : "temporary fallback",
    savedViewStore: databaseAvailable ? "database" : "unavailable",
    reportStore: databaseAvailable ? "database" : "fallback",
    refreshDeltaStore: databaseAvailable ? "database-backed saved evidence" : "saved/mock fallback",
    recentActivityStore: "browser-local",
    summary: databaseAvailable
      ? "Database-backed persistence is available for saved views, decision states, reports, and refresh deltas. Recent activity remains browser-local by design."
      : "Database persistence is currently unavailable. The product remains usable in fallback mode, but saved views and durable decision-state writes will not persist until the database connection returns."
  };
}

export async function listCountries(): Promise<CountryAnalysis[]> {
  return withFallback(async () => {
    const countries = await prisma.country.findMany({
      include: {
        score: true,
        evidenceItems: true
      },
      orderBy: {
        overallScore: "desc"
      }
    });

    const mapped = countries.length ? countries.map(mapCountry) : getCountryAnalyses();
    return attachCountryDecisionStates(mapped);
  }, async () => attachCountryDecisionStates(getCountryAnalyses()));
}

export async function getCountry(slug: string): Promise<CountryAnalysis | undefined> {
  return withFallback(async () => {
    const country = await prisma.country.findUnique({
      where: { slug },
      include: {
        score: true,
        evidenceItems: true
      }
    });

    const mapped = country ? mapCountry(country) : getCountryBySlug(slug);
    if (!mapped) return undefined;
    return (await attachCountryDecisionStates([mapped]))[0];
  }, async () => {
    const country = getCountryBySlug(slug);
    if (!country) return undefined;
    return (await attachCountryDecisionStates([country]))[0];
  });
}

export async function listDistributors(countrySlug?: string): Promise<Distributor[]> {
  return withFallback(async () => {
    const distributors = await prisma.distributor.findMany({
      where: countrySlug
        ? {
            country: {
              is: {
                slug: countrySlug
              }
            }
          }
        : undefined,
      include: {
        country: true,
        evidenceItems: true,
        contacts: true,
        score: true
      },
      orderBy: {
        name: "asc"
      }
    });

    const mapped = distributors.length ? resolveCanonicalCompaniesForDistributors(distributors.map(mapDistributor)).items : resolveCanonicalCompaniesForDistributors(getDistributorsByCountry(countrySlug)).items;
    return attachDistributorDecisionStates(mapped);
  }, async () => attachDistributorDecisionStates(getDistributorsByCountry(countrySlug)));
}

export async function listAllDistributors(): Promise<Distributor[]> {
  return listDistributors();
}

export async function getDistributor(slug: string): Promise<Distributor | undefined> {
  return withFallback(async () => {
    const distributor = await prisma.distributor.findUnique({
      where: { slug },
      include: {
        country: true,
        evidenceItems: true,
        contacts: true,
        score: true
      }
    });

    const mapped = distributor ? mapDistributor(distributor) : getDistributorBySlug(slug);
    if (!mapped) return undefined;
    return (await attachDistributorDecisionStates([mapped]))[0];
  }, async () => {
    const distributor = getDistributorBySlug(slug);
    if (!distributor) return undefined;
    return (await attachDistributorDecisionStates([distributor]))[0];
  });
}

export async function runDistributorSearch(query: string, countrySlug?: string): Promise<Distributor[]> {
  return withFallback(async () => {
    const normalized = query.trim();

    const where: Prisma.DistributorWhereInput = {
      country: countrySlug
        ? {
            is: {
              slug: countrySlug
            }
          }
        : undefined,
      OR: normalized
        ? [
            {
              name: {
                contains: normalized,
                mode: "insensitive" as const
              }
            },
            {
              relevanceSummary: {
                contains: normalized,
                mode: "insensitive" as const
              }
            },
            {
              portfolioSummary: {
                contains: normalized,
                mode: "insensitive" as const
              }
            },
            {
              city: {
                contains: normalized,
                mode: "insensitive" as const
              }
            }
          ]
        : undefined
    };

    const distributors = await prisma.distributor.findMany({
      where,
      include: {
        country: true,
        evidenceItems: true,
        contacts: true,
        score: true
      }
    });

    const mapped = distributors.length
      ? resolveCanonicalCompaniesForDistributors(distributors.map(mapDistributor)).items.sort((left, right) => right.score.totalScore - left.score.totalScore)
      : searchDistributors(query, countrySlug);
    return attachDistributorDecisionStates(mapped);
  }, async () => attachDistributorDecisionStates(searchDistributors(query, countrySlug)));
}

export async function runDistributorSearchFlow(
  query: string,
  countrySlug?: string,
  productFocus?: string,
  searchMode: "local" | "external" = "local"
) {
  if (searchMode === "external") {
    const country = countrySlug ? await getCountry(countrySlug) : undefined;
    const localDistributors = await listAllDistributors();
    const external = await discoverExternalDistributorCandidates({
      countryName: country?.name,
      productFocus,
      searchClue: query
    });

    const externalCandidates = external.candidates.map((candidate) => ({
      ...candidate,
      matchedDistributorSlug: localDistributors.find(
        (item) =>
          item.countryName.toLowerCase() === candidate.countryName.toLowerCase() &&
          item.name.toLowerCase() === candidate.name.toLowerCase()
      )?.slug
    }));

    const canonicalExternal = resolveCanonicalCompaniesForExternalCandidates(externalCandidates);

    if (canonicalExternal.items.length && (await canUseDatabase())) {
      const countryRecord = countrySlug ? await prisma.country.findUnique({ where: { slug: countrySlug } }).catch(() => null) : null;

      await Promise.all(
        canonicalExternal.items.flatMap((candidate) =>
          candidate.evidence.map((item) =>
            prisma.evidenceItem.upsert({
              where: { id: item.id },
              update: {
                countryId: countryRecord?.id ?? null,
                distributorId: null,
                ...toPrismaEvidencePayload(item)
              },
              create: {
                id: item.id,
                countryId: countryRecord?.id ?? undefined,
                ...toPrismaEvidencePayload(item)
              }
            })
          )
        )
      ).catch(() => undefined);
    }

    return {
      coverage: buildExternalCandidateCoverageSummary(externalCandidates, external.configured, external.note),
      discoveryIteration: buildDiscoveryIteration({
        coverage: buildExternalCandidateCoverageSummary(externalCandidates, external.configured, external.note),
        leads: attachCanonicalCompaniesToLeads(buildDistributorLeadsFromExternalCandidates(canonicalExternal.items), canonicalExternal.canonicalCompanies),
        sourceTypesUsed: Array.from(new Set(canonicalExternal.items.flatMap((candidate) => candidate.evidence.map((item) => item.sourceType.replace("public web / ", ""))))),
        externalConfigured: external.configured,
        officialRegistryConnected: false,
        linkedinComplete: canonicalExternal.items.some((candidate) => candidate.evidence.some((item) => item.sourceType.toLowerCase().includes("linkedin"))),
        publicWebEvidenceSparse: canonicalExternal.items.length < 4,
        authorizationEvidenceLimited: !canonicalExternal.items.some((candidate) => candidate.evidence.some((item) => item.sourceType.includes("authorization"))),
        congressSignalsLimited: !canonicalExternal.items.some((candidate) => candidate.evidence.some((item) => item.sourceType.toLowerCase().includes("congress") || item.sourceType.toLowerCase().includes("association") || item.sourceType.toLowerCase().includes("training"))),
        likelyMarketConcentration: Boolean(countrySlug) && canonicalExternal.items.length < 6
      }),
      leads: attachCanonicalCompaniesToLeads(buildDistributorLeadsFromExternalCandidates(canonicalExternal.items), canonicalExternal.canonicalCompanies),
      total: canonicalExternal.items.length,
      items: [],
      searchMode,
      configured: external.configured,
      note: external.note,
      externalCandidates: canonicalExternal.items
    };
  }

  const baseItems = await runDistributorSearch(query, countrySlug);
  const focusTerms = (productFocus ?? "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const items = focusTerms.length
    ? baseItems.filter((item) =>
        focusTerms.every((term) =>
          [item.relevance, item.portfolioSummary, item.serviceSummary, item.countryName]
            .join(" ")
            .toLowerCase()
            .includes(term)
        )
      )
    : baseItems;

  const coverage = buildDistributorCoverageSummary(items, {
    rawLeadCount: baseItems.length,
    relevantCount: items.length,
    marketConcentrationPossible: Boolean(countrySlug) && baseItems.length < 6
  });
  const canonicalLocal = resolveCanonicalCompaniesForDistributors(baseItems);
  const canonicalItems = resolveCanonicalCompaniesForDistributors(items).items;
  const leads = attachCanonicalCompaniesToLeads(buildDistributorLeadsFromDistributors(baseItems), canonicalLocal.canonicalCompanies);

  return {
    total: canonicalItems.length,
    items: canonicalItems,
    searchMode,
    configured: true,
    externalCandidates: [],
    coverage,
    leads,
    discoveryIteration: buildDiscoveryIteration({
      coverage,
      leads,
      sourceTypesUsed: ["local seeded / saved records"],
      externalConfigured: true,
      officialRegistryConnected: false,
      linkedinComplete: items.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("linkedin"))),
      publicWebEvidenceSparse: items.filter((item) => item.evidence.some((evidence) => isPublicWebEvidence(evidence))).length < 3,
      authorizationEvidenceLimited: !items.some((item) => item.evidence.some((evidence) => evidence.sourceType.includes("authorization"))),
      congressSignalsLimited: !items.some((item) => item.evidence.some((evidence) => evidence.sourceType.toLowerCase().includes("congress") || evidence.sourceType.toLowerCase().includes("association") || evidence.sourceType.toLowerCase().includes("training"))),
      likelyMarketConcentration: Boolean(countrySlug) && baseItems.length < 6
    })
  };
}

function toPrismaEvidencePayload(item: {
  id: string;
  sourceName: string;
  sourceType: string;
  url: string;
  summary: string;
  date: string;
  grade: "A" | "B" | "C" | "D";
  confidence: number;
}) {
  return {
    sourceName: item.sourceName,
    sourceType: item.sourceType,
    url: item.url,
    summary: item.summary,
    sourceDate: new Date(item.date),
    grade: item.grade,
    confidence: item.confidence
  };
}

export async function listCountryPublicWebEvidence(slug: string): Promise<ExternalEvidenceResult> {
  const country = await getCountry(slug);
  if (!country) {
    return {
      state: "error",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Country record not found.",
      items: []
    };
  }

  const savedItems = country.evidence.filter(isPublicWebEvidence);
  const refreshRecord = await prisma.country.findUnique({
    where: { slug },
    select: { publicWebRefreshedAt: true }
  }).catch(() => null);

  if (savedItems.length) {
    return {
      state: "ready",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Public web evidence retrieved from saved records.",
      items: savedItems,
      updatedAt: savedItems[0]?.date,
      lastRefreshedAt: refreshRecord?.publicWebRefreshedAt?.toISOString(),
      changeSummary: country.lastRefreshDelta
    };
  }

  return isExternalSearchConfigured()
    ? {
        state: "idle",
        configured: true,
        sourceLabel: "public web evidence",
        message: "No public web evidence has been retrieved for this country yet.",
        items: [],
        lastRefreshedAt: refreshRecord?.publicWebRefreshedAt?.toISOString(),
        changeSummary: country.lastRefreshDelta
      }
    : buildExternalMissingConfigResult("OPENAI_API_KEY is missing. Public web country evidence is awaiting external data connection.");
}

export async function refreshCountryPublicWebEvidence(slug: string): Promise<ExternalEvidenceResult> {
  const country = await getCountry(slug);
  if (!country) {
    return {
      state: "error",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Country record not found.",
      items: []
    };
  }

  const result = await fetchCountryPublicWebEvidence(country);
  if (!result.items.length || !(await canUseDatabase())) {
    return result;
  }

  const countryRecord = await prisma.country.findUnique({ where: { slug } }).catch(() => null);
  if (!countryRecord) {
    return result;
  }

  const previousItems = country.evidence.filter(isPublicWebEvidence);
  const refreshedAt = new Date();
  const changeSummary = buildRefreshDeltaSummary({
    previousItems,
    currentItems: result.items,
    previousRefreshedAt: country.publicWebRefreshedAt,
    currentRefreshedAt: refreshedAt.toISOString()
  });
  await Promise.all(
    result.items.map((item) =>
      prisma.evidenceItem.upsert({
        where: { id: item.id },
        update: {
          countryId: countryRecord.id,
          distributorId: null,
          ...toPrismaEvidencePayload(item)
        },
        create: {
          id: item.id,
          countryId: countryRecord.id,
          ...toPrismaEvidencePayload(item)
        }
      })
    )
  ).catch(() => undefined);

  await prisma.country.update({
    where: { id: countryRecord.id },
    data: {
      publicWebRefreshedAt: refreshedAt,
      lastRefreshDelta: changeSummary as Prisma.InputJsonValue
    }
  }).catch(() => undefined);

  return {
    ...result,
    lastRefreshedAt: refreshedAt.toISOString(),
    changeSummary
  };
}

export async function listDistributorPublicWebEvidence(slug: string): Promise<ExternalEvidenceResult> {
  const distributor = await getDistributor(slug);
  if (!distributor) {
    return {
      state: "error",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Distributor record not found.",
      items: []
    };
  }

  const savedItems = distributor.evidence.filter(isPublicWebEvidence);
  const refreshRecord = await prisma.distributor.findUnique({
    where: { slug },
    select: { publicWebRefreshedAt: true }
  }).catch(() => null);
  if (savedItems.length) {
    return {
      state: "ready",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Public web evidence retrieved from saved records.",
      items: savedItems,
      updatedAt: savedItems[0]?.date,
      lastRefreshedAt: refreshRecord?.publicWebRefreshedAt?.toISOString(),
      changeSummary: distributor.lastRefreshDelta
    };
  }

  return isExternalSearchConfigured()
    ? {
        state: "idle",
        configured: true,
        sourceLabel: "public web evidence",
        message: "No public web evidence has been retrieved for this distributor yet.",
        items: [],
        lastRefreshedAt: refreshRecord?.publicWebRefreshedAt?.toISOString(),
        changeSummary: distributor.lastRefreshDelta
      }
    : buildExternalMissingConfigResult("OPENAI_API_KEY is missing. Public web distributor evidence is awaiting external data connection.");
}

export async function refreshDistributorPublicWebEvidence(slug: string): Promise<ExternalEvidenceResult> {
  const distributor = await getDistributor(slug);
  if (!distributor) {
    return {
      state: "error",
      configured: isExternalSearchConfigured(),
      sourceLabel: "public web evidence",
      message: "Distributor record not found.",
      items: []
    };
  }

  const result = await fetchDistributorPublicWebEvidence(distributor);
  if (!result.items.length || !(await canUseDatabase())) {
    return result;
  }

  const distributorRecord = await prisma.distributor.findUnique({ where: { slug } }).catch(() => null);
  if (!distributorRecord) {
    return result;
  }

  const previousItems = distributor.evidence.filter(isPublicWebEvidence);
  const refreshedAt = new Date();
  const changeSummary = buildRefreshDeltaSummary({
    previousItems,
    currentItems: result.items,
    previousRefreshedAt: distributor.publicWebRefreshedAt,
    currentRefreshedAt: refreshedAt.toISOString()
  });
  await Promise.all(
    result.items.map((item) =>
      prisma.evidenceItem.upsert({
        where: { id: item.id },
        update: {
          distributorId: distributorRecord.id,
          countryId: null,
          ...toPrismaEvidencePayload(item)
        },
        create: {
          id: item.id,
          distributorId: distributorRecord.id,
          ...toPrismaEvidencePayload(item)
        }
      })
    )
  ).catch(() => undefined);

  await prisma.distributor.update({
    where: { id: distributorRecord.id },
    data: {
      publicWebRefreshedAt: refreshedAt,
      lastRefreshDelta: changeSummary as Prisma.InputJsonValue
    }
  }).catch(() => undefined);

  return {
    ...result,
    lastRefreshedAt: refreshedAt.toISOString(),
    changeSummary
  };
}

async function persistCountryAnalysis(analysis: CountryAnalysis): Promise<boolean> {
  if (!(await canUseDatabase())) {
    return false;
  }

  try {
    const country = await prisma.country.upsert({
      where: {
        slug: analysis.slug
      },
      update: {
        name: analysis.name,
        region: analysis.region,
        productFocus: analysis.productFocus,
        marketObjective: analysis.marketObjective,
        priorityTier: analysis.priorityTier,
        recommendedEntryMode: analysis.recommendedEntryMode,
        leadMotion: analysis.leadMotion,
        channelOpenState: analysis.channelOpenState,
        executiveSummary: analysis.executiveSummary,
        overallScore: analysis.overallScore,
        replacementWindowFlag: analysis.replacementWindowFlag
      },
      create: {
        slug: analysis.slug,
        name: analysis.name,
        region: analysis.region,
        productFocus: analysis.productFocus,
        marketObjective: analysis.marketObjective,
        priorityTier: analysis.priorityTier,
        recommendedEntryMode: analysis.recommendedEntryMode,
        leadMotion: analysis.leadMotion,
        channelOpenState: analysis.channelOpenState,
        executiveSummary: analysis.executiveSummary,
        overallScore: analysis.overallScore,
        replacementWindowFlag: analysis.replacementWindowFlag
      }
    });

    await prisma.countryScore.upsert({
      where: {
        countryId: country.id
      },
      update: {
        clinicalDemand: analysis.scoreBreakdown.clinicalDemand,
        octEducationReadiness: analysis.scoreBreakdown.octEducationReadiness,
        marketAccessibility: analysis.scoreBreakdown.marketAccessibility,
        paymentReimbursement: analysis.scoreBreakdown.paymentReimbursement,
        competitiveIntensityWindow: analysis.scoreBreakdown.competitiveIntensityWindow,
        channelAvailability: analysis.scoreBreakdown.channelAvailability,
        strategicFit: analysis.scoreBreakdown.strategicFit,
        geopoliticalComplianceRisk: analysis.scoreBreakdown.geopoliticalComplianceRisk,
        summary: analysis.executiveSummary
      },
      create: {
        countryId: country.id,
        clinicalDemand: analysis.scoreBreakdown.clinicalDemand,
        octEducationReadiness: analysis.scoreBreakdown.octEducationReadiness,
        marketAccessibility: analysis.scoreBreakdown.marketAccessibility,
        paymentReimbursement: analysis.scoreBreakdown.paymentReimbursement,
        competitiveIntensityWindow: analysis.scoreBreakdown.competitiveIntensityWindow,
        channelAvailability: analysis.scoreBreakdown.channelAvailability,
        strategicFit: analysis.scoreBreakdown.strategicFit,
        geopoliticalComplianceRisk: analysis.scoreBreakdown.geopoliticalComplianceRisk,
        summary: analysis.executiveSummary
      }
    });

    for (const evidence of analysis.evidence) {
      await prisma.evidenceItem.upsert({
        where: {
          id: evidence.id
        },
        update: {
          countryId: country.id,
          distributorId: null,
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence
        },
        create: {
          id: evidence.id,
          countryId: country.id,
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence
        }
      });
    }

    return true;
  } catch {
    return false;
  }
}

export async function analyzeCountryIntake(input: CountryAnalysisInput): Promise<CountryAnalysisMutationResult> {
  const slug = slugify(input.countryName);
  const existing = await getCountry(slug);

  if (existing) {
    const persisted = await persistCountryAnalysis(existing);
    return {
      analysis: existing,
      reusedExisting: true,
      persisted,
      mockMode: !persisted
    };
  }

  const analysis = buildCountryIntakeAnalysis(input);
  const persisted = await persistCountryAnalysis(analysis);

  return {
    analysis,
    reusedExisting: false,
    persisted,
    mockMode: !persisted
  };
}

export async function discoverContacts(slug: string) {
  const distributor = await getDistributor(slug);
  return distributor?.contacts ?? [];
}

export async function runGptQuery(
  mode: GptQuery["mode"],
  prompt: string,
  context?: Record<string, unknown>
): Promise<GptQuery> {
  const result = process.env.OPENAI_API_KEY
    ? await runOpenAIQuery(mode, prompt, context)
    : await runOpenAIPlaceholder(mode, prompt, context);

  if (await canUseDatabase()) {
    await prisma.gPTQuery.create({
      data: {
        mode: mode as QueryMode,
        prompt,
        context: (context ?? {}) as Prisma.InputJsonValue,
        answer: result.answer as Prisma.InputJsonValue,
        confidence: result.confidence
      }
    }).catch(() => undefined);
  }

  return result;
}

export async function getGptHistory(): Promise<GptQuery[]> {
  return withFallback(async () => {
    const history = await prisma.gPTQuery.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 12
    });

    return history.length ? history.map(mapGptQuery) : getGptQueryHistory();
  }, getGptQueryHistory);
}

export async function getNextAction(distributorSlug: string, mode: AppMode) {
  const distributor = await getDistributor(distributorSlug);
  if (!distributor) return undefined;

  const country = await getCountry(distributor.countrySlug);
  if (!country) return undefined;

  return generateNextBestAction(country, distributor, mode);
}

export async function exportReport(type: "country" | "distributor" | "operator", id?: string, context: ReportContextParams = {}) {
  if (!(await canUseDatabase())) {
    if ((type === "country" || type === "distributor") && !id) {
      throw new ProductDataError("REPORT_CONTEXT_INVALID", "A target country or distributor is required for this report.");
    }

    const fallbackReport = getExportReport(type, id, context);
    if ((type === "country" || type === "distributor") && fallbackReport.type !== type) {
      throw new ProductDataError("REPORT_SOURCE_NOT_FOUND", "The requested report source could not be found in saved or fallback data.");
    }

    return fallbackReport;
  }

  if (type === "country" && id) {
    const country = await getCountry(id);
    if (country) {
      const countryDistributors = await listDistributors(country.slug);
      return buildCountryReport(country, context, countryDistributors);
    }

    throw new ProductDataError("REPORT_SOURCE_NOT_FOUND", "The requested country report source could not be found.");
  }

  if (type === "distributor" && id) {
    const distributor = await getDistributor(id);
    if (distributor) {
      const countryDistributors = await listDistributors(distributor.countrySlug);
      return buildDistributorReport(distributor, context, countryDistributors);
    }

    throw new ProductDataError("REPORT_SOURCE_NOT_FOUND", "The requested distributor report source could not be found.");
  }

  if ((type === "country" || type === "distributor") && !id) {
    throw new ProductDataError("REPORT_CONTEXT_INVALID", "A target country or distributor is required for this report.");
  }

  const [countries, distributors] = await Promise.all([listCountries(), listAllDistributors()]);
  return buildOperatorReport(countries, distributors, context);
}

export async function exportReportWithPersistence(
  type: "country" | "distributor" | "operator",
  id?: string,
  context: ReportContextParams = {}
): Promise<ReportExportResult> {
  const report = await exportReport(type, id, context);

  if (!(await canUseDatabase())) {
    return {
      report,
      persisted: false,
      mockMode: true
    };
  }

  try {
    const country = type === "country" && id ? await prisma.country.findUnique({ where: { slug: id } }) : null;
    const distributor = type === "distributor" && id ? await prisma.distributor.findUnique({ where: { slug: id } }) : null;
    const reportType = type === "country" ? "COUNTRY" : type === "distributor" ? "DISTRIBUTOR" : "OPERATOR";
    const existingReport = await prisma.report.findFirst({
      where: {
        title: report.title,
        type: reportType,
        countryId: country?.id,
        distributorId: distributor?.id
      },
      orderBy: {
        generatedAt: "desc"
      }
    });

    if (existingReport) {
      await prisma.report.update({
        where: {
          id: existingReport.id
        },
        data: {
          generatedAt: new Date(report.createdAt),
          payload: report.payload as Prisma.InputJsonValue
        }
      });
    } else {
      await prisma.report.create({
        data: {
          title: report.title,
          type: reportType,
          countryId: country?.id,
          distributorId: distributor?.id,
          payload: report.payload as Prisma.InputJsonValue
        }
      });
    }

    return {
      report,
      persisted: true,
      mockMode: false
    };
  } catch {
    return {
      report,
      persisted: false,
      mockMode: true
    };
  }
}
