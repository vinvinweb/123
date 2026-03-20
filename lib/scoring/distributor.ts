import type { Distributor, DistributorScore } from "@/lib/types";

const tierForScore = (score: number): DistributorScore["tier"] => {
  if (score >= 85) return "A / Priority Target";
  if (score >= 70) return "B / Qualified Target";
  if (score >= 55) return "C / Conditional Target";
  return "D / Low Priority";
};

export function hasKnockoutRisk(distributor: Distributor): boolean {
  const lower = [
    distributor.relevance,
    distributor.portfolioSummary,
    distributor.serviceSummary
  ]
    .join(" ")
    .toLowerCase();

  return (
    lower.includes("generic trading only") ||
    lower.includes("no cardiovascular") ||
    lower.includes("no service") ||
    lower.includes("hard incumbent lock")
  );
}

export function scoreDistributor(distributor: Distributor): Distributor {
  const knockout = hasKnockoutRisk(distributor);
  const total = Object.values(distributor.score.breakdown).reduce((sum, value) => sum + value, 0);
  const totalScore = knockout ? Math.min(total, 54) : total;

  return {
    ...distributor,
    score: {
      ...distributor.score,
      knockout,
      totalScore,
      tier: tierForScore(totalScore)
    }
  };
}

