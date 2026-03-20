import { slugify } from "@/lib/utils";
import type { CountryAnalysis, CountryAnalysisInput } from "@/lib/types";

export function deriveCountryPriorityTier(score: number): CountryAnalysis["priorityTier"] {
  if (score >= 80) return "Tier 1";
  if (score >= 65) return "Tier 2";
  if (score >= 50) return "Tier 3";
  return "Tier 4";
}

export function scoreCountry(analysis: CountryAnalysis): CountryAnalysis {
  const total = Object.values(analysis.scoreBreakdown).reduce((sum, value) => sum + value, 0);
  const overallScore = Math.max(0, Math.min(100, total));

  return {
    ...analysis,
    overallScore,
    priorityTier: deriveCountryPriorityTier(overallScore)
  };
}

export function buildCountryIntakeAnalysis(input: CountryAnalysisInput): CountryAnalysis {
  const hasCardioFocus = /cardio|oct|vascular|interventional/i.test(input.productFocus);
  const baseScore = hasCardioFocus ? 6 : 4;

  return scoreCountry({
    id: `country-intake-${slugify(input.countryName)}`,
    slug: slugify(input.countryName),
    name: input.countryName,
    region: "Pending validation",
    productFocus: input.productFocus,
    marketObjective: input.marketObjective,
    overallScore: 0,
    priorityTier: "Tier 4",
    recommendedEntryMode: "Project / Tender-led Entry",
    replacementWindowFlag: false,
    leadMotion: "Clinical Education",
    channelOpenState: "Selective",
    executiveSummary:
      "Initial intake record created from user-provided inputs only. No external market evidence has been collected yet, so this result should be treated as a placeholder analysis rather than a validated market-entry conclusion.",
    scoreBreakdown: {
      clinicalDemand: baseScore,
      octEducationReadiness: baseScore - 1,
      marketAccessibility: baseScore - 1,
      paymentReimbursement: baseScore - 2,
      competitiveIntensityWindow: baseScore - 1,
      channelAvailability: baseScore - 1,
      strategicFit: hasCardioFocus ? 7 : 5,
      geopoliticalComplianceRisk: 4
    },
    evidence: [
      {
        id: `evidence-intake-${slugify(input.countryName)}`,
        sourceName: "User intake form",
        sourceType: "operator input",
        url: "about:blank",
        summary: `Requested country: ${input.countryName}. Product focus: ${input.productFocus}. Market objective: ${input.marketObjective}. External evidence collection is still required.`,
        date: new Date().toISOString(),
        grade: "D",
        confidence: 28
      }
    ]
  });
}
