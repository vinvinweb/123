import { createHash } from "node:crypto";
import { mapSourceFamily } from "@/lib/source-coverage";
import type {
  CanonicalCompany,
  CanonicalMatchConfidence,
  Distributor,
  DistributorLead,
  EvidenceItem,
  ExternalDistributorCandidate
} from "@/lib/types";

type EntitySource = {
  id: string;
  name: string;
  aliases: string[];
  countryJurisdiction: string;
  evidence: EvidenceItem[];
};

type CanonicalizedResult<T> = {
  canonicalCompanies: CanonicalCompany[];
  byId: Map<string, CanonicalCompany>;
  items: T[];
};

function normalizeName(value: string) {
  return value
    .toLowerCase()
    .replace(/\b(ltd|limited|inc|corp|corporation|sa|s\.a\.|llc|gmbh|srl|solutions|medical|healthcare)\b/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractHostname(value: string) {
  try {
    const url = new URL(value);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function extractCompanyWebsite(urls: string[]) {
  return urls
    .map(extractHostname)
    .filter(Boolean)
    .filter((host) => !host.includes("linkedin.com"));
}

function extractLinkedInUrls(urls: string[]) {
  return urls.filter((url) => url.toLowerCase().includes("linkedin.com/company"));
}

function extractRegistryLinks(urls: string[]) {
  return urls.filter((url) => {
    const lower = url.toLowerCase();
    return lower.includes("gov") || lower.includes("registry") || lower.includes("import") || lower.includes("authoriz");
  });
}

function overlap<T>(left: T[], right: T[]) {
  const rightSet = new Set(right);
  return left.some((item) => rightSet.has(item));
}

function inferMatchConfidence(left: EntitySource, right: EntitySource): CanonicalMatchConfidence {
  if (left.countryJurisdiction !== right.countryJurisdiction) return "unresolved";

  const leftUrls = left.evidence.map((item) => item.url);
  const rightUrls = right.evidence.map((item) => item.url);
  const sharedDomain = overlap(extractCompanyWebsite(leftUrls), extractCompanyWebsite(rightUrls));
  const sharedLinkedIn = overlap(extractLinkedInUrls(leftUrls), extractLinkedInUrls(rightUrls));
  const sharedRegistry = overlap(extractRegistryLinks(leftUrls), extractRegistryLinks(rightUrls));
  const normalizedEqual = normalizeName(left.name) === normalizeName(right.name);
  const aliasOverlap = overlap(
    left.aliases.map(normalizeName).concat(normalizeName(left.name)),
    right.aliases.map(normalizeName).concat(normalizeName(right.name))
  );

  if (sharedDomain || sharedLinkedIn || sharedRegistry || normalizedEqual) return "strong canonical match";
  if (aliasOverlap) return "likely match";
  const contained =
    normalizeName(left.name).includes(normalizeName(right.name)) ||
    normalizeName(right.name).includes(normalizeName(left.name));
  return contained ? "possible match" : "unresolved";
}

function buildCanonicalCompany(cluster: EntitySource[], confidence: CanonicalMatchConfidence): CanonicalCompany {
  const evidence = cluster.flatMap((item) => item.evidence);
  const allUrls = evidence.map((item) => item.url);
  const canonicalName =
    cluster.map((item) => item.name).sort((a, b) => a.length - b.length)[0] ?? "Unknown entity";

  return {
    canonicalId: `canonical-${createHash("sha1").update(`${cluster[0]?.countryJurisdiction}-${canonicalName}`).digest("hex").slice(0, 12)}`,
    canonicalCompanyName: canonicalName,
    aliases: Array.from(new Set(cluster.flatMap((item) => [item.name, ...item.aliases]).filter((alias) => alias !== canonicalName))),
    websites: Array.from(new Set(extractCompanyWebsite(allUrls))),
    linkedinUrls: Array.from(new Set(extractLinkedInUrls(allUrls))),
    countryJurisdiction: cluster[0]?.countryJurisdiction ?? "",
    sourceFamilyReferences: Array.from(new Set(evidence.map((item) => mapSourceFamily(item.sourceType)))),
    relatedEvidenceIds: Array.from(new Set(evidence.map((item) => item.id))),
    registryAuthorizationLinks: Array.from(new Set(extractRegistryLinks(allUrls))),
    canonicalMatchConfidence: confidence,
    matchedSourceNames: Array.from(new Set(cluster.map((item) => item.name)))
  };
}

function resolveCanonicalEntities<T extends EntitySource>(
  items: T[],
  projector: (item: T, canonical: CanonicalCompany) => T
): CanonicalizedResult<T> {
  const groups: Array<{ confidence: CanonicalMatchConfidence; members: T[] }> = [];

  for (const item of items) {
    let placed = false;

    for (const group of groups) {
      const confidence = inferMatchConfidence(group.members[0], item);
      if (confidence === "strong canonical match" || confidence === "likely match") {
        group.members.push(item);
        group.confidence = group.confidence === "strong canonical match" || confidence === "strong canonical match"
          ? "strong canonical match"
          : "likely match";
        placed = true;
        break;
      }
    }

    if (!placed) {
      groups.push({ confidence: "unresolved", members: [item] });
    }
  }

  const canonicalCompanies = groups.map((group) => {
    const confidence = group.members.length === 1 && group.confidence === "unresolved" ? "unresolved" : group.confidence;
    return buildCanonicalCompany(group.members, confidence);
  });

  const byId = new Map<string, CanonicalCompany>();
  const itemsWithCanonical = groups.flatMap((group, index) =>
    group.members.map((item) => {
      const canonical = canonicalCompanies[index];
      byId.set(item.id, canonical);
      return projector(item, canonical);
    })
  );

  return {
    canonicalCompanies,
    byId,
    items: itemsWithCanonical
  };
}

export function resolveCanonicalCompaniesForDistributors(distributors: Distributor[]): CanonicalizedResult<Distributor> {
  const sources: Array<Distributor & EntitySource> = distributors.map((item) => ({
    ...item,
    aliases: [item.name],
    countryJurisdiction: item.countryName
  }));

  return resolveCanonicalEntities(sources, (item, canonical) => ({
    ...item,
    canonicalCompany: canonical
  }));
}

export function resolveCanonicalCompaniesForExternalCandidates(candidates: ExternalDistributorCandidate[]): CanonicalizedResult<ExternalDistributorCandidate> {
  const sources: Array<ExternalDistributorCandidate & EntitySource> = candidates.map((item) => ({
    ...item,
    aliases: [item.name],
    countryJurisdiction: item.countryName
  }));

  return resolveCanonicalEntities(sources, (item, canonical) => ({
    ...item,
    canonicalCompany: canonical
  }));
}

export function attachCanonicalCompaniesToLeads(leads: DistributorLead[], canonicalCompanies: CanonicalCompany[]) {
  return leads.map((lead) => {
    const canonical = canonicalCompanies.find((company) =>
      company.matchedSourceNames.some((name) => normalizeName(name) === lead.normalizedCompanyName)
      || company.aliases.some((alias) => normalizeName(alias) === lead.normalizedCompanyName)
    );

    return {
      ...lead,
      canonicalCompany: canonical
    };
  });
}
