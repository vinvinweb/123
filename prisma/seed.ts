import { Prisma, QueryMode } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { mockCountryAnalyses, mockDistributors, mockQueries } from "../lib/mock-data";

async function seedCountries() {
  for (const country of mockCountryAnalyses) {
    const persistedCountry = await prisma.country.upsert({
      where: { slug: country.slug },
      update: {
        name: country.name,
        region: country.region,
        productFocus: country.productFocus,
        marketObjective: country.marketObjective,
        priorityTier: country.priorityTier,
        recommendedEntryMode: country.recommendedEntryMode,
        leadMotion: country.leadMotion,
        channelOpenState: country.channelOpenState,
        executiveSummary: country.executiveSummary,
        overallScore: country.overallScore,
        replacementWindowFlag: country.replacementWindowFlag
      },
      create: {
        id: country.id,
        slug: country.slug,
        name: country.name,
        region: country.region,
        productFocus: country.productFocus,
        marketObjective: country.marketObjective,
        priorityTier: country.priorityTier,
        recommendedEntryMode: country.recommendedEntryMode,
        leadMotion: country.leadMotion,
        channelOpenState: country.channelOpenState,
        executiveSummary: country.executiveSummary,
        overallScore: country.overallScore,
        replacementWindowFlag: country.replacementWindowFlag
      }
    });

    await prisma.countryScore.upsert({
      where: { countryId: persistedCountry.id },
      update: {
        clinicalDemand: country.scoreBreakdown.clinicalDemand,
        octEducationReadiness: country.scoreBreakdown.octEducationReadiness,
        marketAccessibility: country.scoreBreakdown.marketAccessibility,
        paymentReimbursement: country.scoreBreakdown.paymentReimbursement,
        competitiveIntensityWindow: country.scoreBreakdown.competitiveIntensityWindow,
        channelAvailability: country.scoreBreakdown.channelAvailability,
        strategicFit: country.scoreBreakdown.strategicFit,
        geopoliticalComplianceRisk: country.scoreBreakdown.geopoliticalComplianceRisk,
        summary: country.executiveSummary
      },
      create: {
        countryId: persistedCountry.id,
        clinicalDemand: country.scoreBreakdown.clinicalDemand,
        octEducationReadiness: country.scoreBreakdown.octEducationReadiness,
        marketAccessibility: country.scoreBreakdown.marketAccessibility,
        paymentReimbursement: country.scoreBreakdown.paymentReimbursement,
        competitiveIntensityWindow: country.scoreBreakdown.competitiveIntensityWindow,
        channelAvailability: country.scoreBreakdown.channelAvailability,
        strategicFit: country.scoreBreakdown.strategicFit,
        geopoliticalComplianceRisk: country.scoreBreakdown.geopoliticalComplianceRisk,
        summary: country.executiveSummary
      }
    });

    for (const evidence of country.evidence) {
      await prisma.evidenceItem.upsert({
        where: { id: evidence.id },
        update: {
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence,
          countryId: persistedCountry.id,
          distributorId: null
        },
        create: {
          id: evidence.id,
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence,
          countryId: persistedCountry.id
        }
      });
    }
  }
}

async function seedDistributors() {
  for (const distributor of mockDistributors) {
    const country = mockCountryAnalyses.find((item) => item.slug === distributor.countrySlug);
    if (!country) continue;

    const persistedCountry = await prisma.country.findUnique({
      where: {
        slug: country.slug
      }
    });
    if (!persistedCountry) continue;

    const persistedDistributor = await prisma.distributor.upsert({
      where: { slug: distributor.slug },
      update: {
        countryId: persistedCountry.id,
        name: distributor.name,
        city: distributor.city,
        coverage: distributor.coverage,
        relevanceSummary: distributor.relevance,
        portfolioSummary: distributor.portfolioSummary,
        serviceSummary: distributor.serviceSummary,
        decisionStructure: distributor.decisionStructure,
        confidence: distributor.confidence,
        replacementWindowFlag: distributor.replacementWindowFlag,
        knockout: distributor.score.knockout
      },
      create: {
        id: distributor.id,
        slug: distributor.slug,
        countryId: persistedCountry.id,
        name: distributor.name,
        city: distributor.city,
        coverage: distributor.coverage,
        relevanceSummary: distributor.relevance,
        portfolioSummary: distributor.portfolioSummary,
        serviceSummary: distributor.serviceSummary,
        decisionStructure: distributor.decisionStructure,
        confidence: distributor.confidence,
        replacementWindowFlag: distributor.replacementWindowFlag,
        knockout: distributor.score.knockout
      }
    });

    await prisma.distributorScore.upsert({
      where: { distributorId: persistedDistributor.id },
      update: {
        totalScore: distributor.score.totalScore,
        channelFit: distributor.score.breakdown.channelFit,
        portfolioFit: distributor.score.breakdown.portfolioFit,
        clinicalAccess: distributor.score.breakdown.clinicalAccess,
        commercialExecution: distributor.score.breakdown.commercialExecution,
        regulatoryImportReadiness: distributor.score.breakdown.regulatoryImportReadiness,
        serviceApplicationSupport: distributor.score.breakdown.serviceApplicationSupport,
        strategicAlignment: distributor.score.breakdown.strategicAlignment,
        decisionAccess: distributor.score.breakdown.decisionAccess,
        tier: distributor.score.tier,
        suggestedAction: distributor.score.suggestedAction,
        confidence: distributor.score.confidence,
        topStrengths: distributor.score.strengths as Prisma.JsonArray,
        topRisks: distributor.score.risks as Prisma.JsonArray
      },
      create: {
        distributorId: persistedDistributor.id,
        totalScore: distributor.score.totalScore,
        channelFit: distributor.score.breakdown.channelFit,
        portfolioFit: distributor.score.breakdown.portfolioFit,
        clinicalAccess: distributor.score.breakdown.clinicalAccess,
        commercialExecution: distributor.score.breakdown.commercialExecution,
        regulatoryImportReadiness: distributor.score.breakdown.regulatoryImportReadiness,
        serviceApplicationSupport: distributor.score.breakdown.serviceApplicationSupport,
        strategicAlignment: distributor.score.breakdown.strategicAlignment,
        decisionAccess: distributor.score.breakdown.decisionAccess,
        tier: distributor.score.tier,
        suggestedAction: distributor.score.suggestedAction,
        confidence: distributor.score.confidence,
        topStrengths: distributor.score.strengths as Prisma.JsonArray,
        topRisks: distributor.score.risks as Prisma.JsonArray
      }
    });

    for (const evidence of distributor.evidence) {
      await prisma.evidenceItem.upsert({
        where: { id: evidence.id },
        update: {
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence,
          distributorId: persistedDistributor.id,
          countryId: null
        },
        create: {
          id: evidence.id,
          sourceName: evidence.sourceName,
          sourceType: evidence.sourceType,
          url: evidence.url,
          summary: evidence.summary,
          sourceDate: new Date(evidence.date),
          grade: evidence.grade,
          confidence: evidence.confidence,
          distributorId: persistedDistributor.id
        }
      });
    }

    for (const contact of distributor.contacts) {
      await prisma.contact.upsert({
        where: { id: contact.id },
        update: {
          distributorId: persistedDistributor.id,
          name: contact.name,
          title: contact.title,
          department: contact.department,
          email: contact.email ?? null,
          linkedinUrl: contact.linkedinUrl ?? null,
          contactType: contact.contactType,
          confidence: contact.confidence
        },
        create: {
          id: contact.id,
          distributorId: persistedDistributor.id,
          name: contact.name,
          title: contact.title,
          department: contact.department,
          email: contact.email ?? null,
          linkedinUrl: contact.linkedinUrl ?? null,
          contactType: contact.contactType,
          confidence: contact.confidence
        }
      });
    }
  }
}

async function seedGptHistory() {
  for (const query of mockQueries) {
    await prisma.gPTQuery.upsert({
      where: { id: query.id },
      update: {
        mode: query.mode as QueryMode,
        prompt: query.prompt,
        context: {},
        answer: query.answer as Prisma.InputJsonValue,
        confidence: query.confidence
      },
      create: {
        id: query.id,
        mode: query.mode as QueryMode,
        prompt: query.prompt,
        context: {},
        answer: query.answer as Prisma.InputJsonValue,
        confidence: query.confidence
      }
    });
  }
}

async function main() {
  await seedCountries();
  await seedDistributors();
  await seedGptHistory();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Prisma seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
