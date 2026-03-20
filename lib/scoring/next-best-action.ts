import type { AppMode, CountryAnalysis, Distributor } from "@/lib/types";

export type NextBestAction = {
  actionLevel: string;
  outreachTarget: string;
  objective: string;
  materials: string[];
  validationQuestions: string[];
  riskNotes: string[];
  positioningAngle: string;
};

export function generateNextBestAction(
  country: CountryAnalysis,
  distributor: Distributor,
  mode: AppMode
): NextBestAction {
  const isPriority = distributor.score.tier.startsWith("A") || distributor.score.tier.startsWith("B");

  return {
    actionLevel: isPriority ? "Immediate priority outreach" : "Evidence validation before outreach",
    outreachTarget: isPriority ? "Owner / GM / Cardiovascular BU Head" : "Commercial manager or service lead",
    objective: country.replacementWindowFlag
      ? "Validate replacement timing against incumbent premium pathways and secure a strategy call."
      : "Confirm channel commitment, clinical access, and launch-readiness fit.",
    materials: [
      "Vivolight cardiovascular OCT overview",
      "Clinical education deck",
      "First-call agenda",
      mode === "operator" ? "Executive market-entry memo" : "Distributor qualification checklist"
    ],
    validationQuestions: [
      "Which cath labs and interventional cardiology accounts are directly covered?",
      "What service and application support can be committed in the first 90 days?",
      "How open is the portfolio to a premium OCT replacement discussion?"
    ],
    riskNotes: distributor.score.risks,
    positioningAngle: country.replacementWindowFlag
      ? "Position Vivolight as a credible premium-alternative growth platform with clinical education upside."
      : "Position Vivolight as a disciplined cardiovascular growth platform requiring strong execution and training."
  };
}

