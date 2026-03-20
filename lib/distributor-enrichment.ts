import { normalizePublicWebSourceType } from "@/lib/evidence-insights";
import type { CapabilityInferenceStatus, Distributor, DistributorCapabilityInference, DistributorCapabilityIntelligence, EvidenceItem } from "@/lib/types";

function extractBySource(items: EvidenceItem[], source: string) {
  return items.filter((item) => normalizePublicWebSourceType(item.sourceType) === source);
}

function findSignals(items: EvidenceItem[], patterns: Array<{ test: RegExp; signal: string }>) {
  const text = items.map((item) => `${item.sourceName} ${item.sourceType} ${item.summary}`.toLowerCase()).join(" ");
  return patterns
    .filter((pattern) => pattern.test.test(text))
    .map((pattern) => pattern.signal);
}

function toStatus(score: number): CapabilityInferenceStatus {
  if (score >= 3) return "supported";
  if (score === 2) return "partially supported";
  if (score === 1) return "weakly supported";
  return "not evidenced";
}

function scoreCapability(items: EvidenceItem[], patterns: RegExp[]) {
  const text = items.map((item) => `${item.sourceName} ${item.sourceType} ${item.summary}`.toLowerCase()).join(" ");
  return patterns.reduce((sum, pattern) => sum + (pattern.test(text) ? 1 : 0), 0);
}

export function buildDistributorCapabilityIntelligence(distributor: Distributor): DistributorCapabilityIntelligence {
  const publicItems = distributor.evidence.filter((item) => item.sourceType.startsWith("public web /"));
  const officialWebsiteItems = extractBySource(publicItems, "official website");
  const linkedInItems = extractBySource(publicItems, "LinkedIn");
  const brandItems = extractBySource(publicItems, "brand / authorization");
  const eventItems = [
    ...extractBySource(publicItems, "exhibition / congress"),
    ...extractBySource(publicItems, "association / training")
  ];

  const companyPageSignals = findSignals(officialWebsiteItems, [
    { test: /about|company|who we are|history/, signal: "Company-page structure suggests an organized corporate profile beyond a minimal landing page." },
    { test: /products|portfolio|brands|solutions/, signal: "Product or portfolio pages suggest a more developed commercial catalog and category positioning." },
    { test: /partners|partner|authorized|distribution/, signal: "Partner or brand pages suggest outward-facing distributor or authorization positioning." },
    { test: /leadership|team|management|founder/, signal: "Leadership or team pages suggest visible organizational structure rather than anonymous trading presence." },
    { test: /support|service|application|maintenance/, signal: "Support or service pages suggest post-sale capability and application-support readiness." },
    { test: /contact|office|location|warehouse/, signal: "Contact, office, or footprint pages suggest visible local operating presence." }
  ]);

  const linkedinSignals = findSignals(linkedInItems, [
    { test: /employee|team|growing|specialist/, signal: "LinkedIn signals suggest visible team scale or organizational presence." },
    { test: /sales|commercial|business development|marketing/, signal: "LinkedIn signals show commercial-facing roles, which supports execution maturity." },
    { test: /clinical|application|education|training/, signal: "LinkedIn signals show clinical or application-facing roles, which supports onboarding depth." },
    { test: /regulatory|ra|quality|compliance/, signal: "LinkedIn signals show regulatory or quality-related roles, which can support access readiness." },
    { test: /cardiology|device|imaging|medical/, signal: "LinkedIn positioning supports cardiology, device, or imaging relevance." }
  ]);

  const brandPartnerSignals = findSignals(brandItems, [
    { test: /authorized|authorization|official distributor/, signal: "Brand-page evidence suggests some form of authorization or official distributor relationship." },
    { test: /partner|regional partner|exclusive|represented by/, signal: "Brand-page evidence suggests regional or commercial partner positioning." },
    { test: /brand|portfolio|represented brands/, signal: "Brand-page evidence suggests a broader represented-brand portfolio." },
    { test: /support|training|application/, signal: "Brand-page evidence suggests partner-side support or training activity." }
  ]);

  const commercialSignals = findSignals([...officialWebsiteItems, ...brandItems, ...eventItems], [
    { test: /tender|procurement|project/, signal: "Project or tender-related signals suggest institutional or procurement-facing commercial activity." },
    { test: /service|support|maintenance|application/, signal: "Service or support footprint signals suggest deeper post-sale execution capability." },
    { test: /office|warehouse|coverage|nationwide|regional/, signal: "Local office, warehouse, or coverage clues suggest broader commercial operating footprint." },
    { test: /congress|exhibition|booth|event|training/, signal: "Event participation or support signals suggest market-facing commercial presence." }
  ]);

  const organizationalMaturitySignals = [
    ...companyPageSignals.filter((item) => /organiz|leadership|corporate|contact|office|catalog/i.test(item)),
    ...linkedinSignals.filter((item) => /team scale|commercial|clinical|regulatory/i.test(item)),
    ...commercialSignals.filter((item) => /footprint|institutional|commercial/i.test(item))
  ];

  const capabilityInference: DistributorCapabilityInference = {
    importCapability: toStatus(scoreCapability(publicItems, [/import/i, /importer/i, /distribution/i, /customs/i])),
    authorizationSupport: toStatus(scoreCapability(publicItems, [/authorization/i, /authorized/i, /brand/i, /registration holder/i])),
    localRepresentation: toStatus(scoreCapability(publicItems, [/local representative/i, /authorized representative/i, /legal entity/i, /office|location/i])),
    registryFamiliarity: toStatus(scoreCapability(publicItems, [/registry/i, /regulatory/i, /registration/i, /compliance/i])),
    hospitalAccess: toStatus(scoreCapability(publicItems, [/hospital/i, /cath lab/i, /cardiology/i, /interventional/i, /tender/i])),
    trainingEducationCapability: toStatus(scoreCapability(publicItems, [/training/i, /education/i, /application/i, /workshop/i])),
    equipmentSupportReadiness: toStatus(scoreCapability(publicItems, [/service/i, /support/i, /maintenance/i, /application/i])),
    commercialExecutionMaturity: toStatus(scoreCapability(publicItems, [/sales/i, /marketing/i, /office/i, /coverage/i, /event/i, /project/i]))
  };

  const topImplications = [
    capabilityInference.trainingEducationCapability === "supported" || capabilityInference.trainingEducationCapability === "partially supported"
      ? "Clinical training and education support looks more credible than a pure low-touch trading model."
      : null,
    capabilityInference.equipmentSupportReadiness === "supported" || capabilityInference.equipmentSupportReadiness === "partially supported"
      ? "Service and equipment-support readiness looks more credible than a sales-only model."
      : null,
    capabilityInference.authorizationSupport === "supported" || capabilityInference.registryFamiliarity === "supported"
      ? "Authorization or registry-related support looks more visible than in a purely commercial profile."
      : null,
    capabilityInference.hospitalAccess === "not evidenced"
      ? "Hospital or cath-lab access remains weakly evidenced and should be validated before stronger partnership assumptions."
      : null
  ].filter(Boolean) as string[];

  const sparse = publicItems.length < 4 || (!officialWebsiteItems.length && !linkedInItems.length);
  const summary =
    sparse
      ? "Distributor enrichment remains evidence-thin. Some capability signals are visible, but company-page, LinkedIn, brand, and commercial traces are still too sparse for strong maturity claims."
      : "Distributor enrichment now combines company-page, LinkedIn, brand-page, and commercial clues to infer capability more credibly without overstating certainty.";

  return {
    companyPageSignals,
    linkedinSignals,
    brandPartnerSignals,
    commercialSignals,
    organizationalMaturitySignals,
    capabilityInference,
    topImplications: topImplications.length ? topImplications : ["Current evidence does not yet justify strong hidden-capability assumptions."],
    sparse,
    summary
  };
}
