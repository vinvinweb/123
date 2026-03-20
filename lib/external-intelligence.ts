import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { createHash } from "node:crypto";
import { z } from "zod";
import type { CountryAnalysis, Distributor, EvidenceItem, ExternalDistributorCandidate, ExternalEvidenceResult } from "@/lib/types";

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  : null;

const evidenceSchema = z.object({
  sourceName: z.string(),
  sourceType: z.enum([
    "official company about page",
    "official product or brand page",
    "company leadership or team page",
    "company support or service page",
    "company contact page",
    "company news page",
    "linkedin company page",
    "official registry or importer record",
    "registration holder or authorized representative page",
    "qualification or documentation page",
    "brand authorization page",
    "official distributor listing or regional partner page",
    "exhibition or congress listing",
    "association sponsor or training page"
  ]),
  url: z.string().url(),
  summary: z.string(),
  date: z.string().optional(),
  confidence: z.number().min(0).max(100)
});

const countryEvidenceSchema = z.object({
  executiveSummary: z.string(),
  items: z.array(evidenceSchema).max(8)
});

const distributorCandidateSchema = z.object({
  name: z.string(),
  countryName: z.string(),
  summary: z.string(),
  evidence: z.array(evidenceSchema).min(1).max(6)
});

const distributorDiscoverySchema = z.object({
  executiveSummary: z.string(),
  candidates: z.array(distributorCandidateSchema).max(6)
});

type WebEvidenceInput = z.infer<typeof evidenceSchema>;

function makeEvidenceId(prefix: string, value: string) {
  return `${prefix}-${createHash("sha1").update(value).digest("hex").slice(0, 16)}`;
}

function toEvidenceItems(prefix: string, items: WebEvidenceInput[]): EvidenceItem[] {
  const timestamp = new Date().toISOString();

  return items.map((item) => ({
    id: makeEvidenceId(prefix, `${item.url}-${item.sourceName}`),
    sourceName: item.sourceName,
    sourceType: `public web / ${item.sourceType}`,
    url: item.url,
    summary: item.summary,
    date: item.date ?? timestamp,
    grade:
      item.sourceType === "official registry or importer record" ||
      item.sourceType === "registration holder or authorized representative page" ||
      item.sourceType === "qualification or documentation page"
        ? "A"
        : item.sourceType === "brand authorization page" ||
            item.sourceType === "official distributor listing or regional partner page" ||
            item.sourceType.startsWith("official")
          ? "B"
          : "C",
    confidence: item.confidence
  }));
}

export function isExternalSearchConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function isPublicWebEvidence(item: EvidenceItem) {
  return item.sourceType.startsWith("public web /");
}

export function buildExternalMissingConfigResult(message: string): ExternalEvidenceResult {
  return {
    state: "missing_config",
    configured: false,
    sourceLabel: "public web evidence",
    message,
    items: []
  };
}

export async function fetchCountryPublicWebEvidence(country: CountryAnalysis): Promise<ExternalEvidenceResult> {
  if (!client) {
    return buildExternalMissingConfigResult(
      "OPENAI_API_KEY is missing. Public web evidence retrieval is not active yet."
    );
  }

  try {
    const response = await client.responses.parse({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      tools: [
        {
          type: "web_search_preview",
          search_context_size: "medium"
        } as never
      ],
      input: [
        {
          role: "system",
          content: `Search the public web for market-entry evidence about ${country.name} related to ${country.productFocus}.
Return only publicly available web evidence.
Prioritize official company pages, official registry/importer pages, authorization-holder clues, qualification/documentation pages, association pages, congress listings, training activity, and brand authorization or distributor pages.
Do not invent sources. If evidence is weak, return fewer items.`
        },
        {
          role: "user",
          content: `Country: ${country.name}
Product focus: ${country.productFocus}
Market objective: ${country.marketObjective}
Need: public web evidence supporting a cardiovascular market-entry view.`
        }
      ],
      text: {
        format: zodTextFormat(countryEvidenceSchema, "country_public_web_evidence")
      }
    });

    const parsed = response.output_parsed;
    if (!parsed) {
      return {
        state: "error",
        configured: true,
        sourceLabel: "public web evidence",
        message: "OpenAI returned no structured web evidence for this country.",
        items: []
      };
    }

    return {
      state: "ready",
      configured: true,
      sourceLabel: "public web evidence",
      message: parsed.executiveSummary,
      items: toEvidenceItems(`country-web-${country.slug}`, parsed.items),
      updatedAt: new Date().toISOString()
    };
  } catch {
    return {
      state: "error",
      configured: true,
      sourceLabel: "public web evidence",
      message: "Public web evidence retrieval failed. Please retry after confirming OpenAI web search access.",
      items: []
    };
  }
}

export async function fetchDistributorPublicWebEvidence(
  distributor: Distributor
): Promise<ExternalEvidenceResult> {
  if (!client) {
    return buildExternalMissingConfigResult(
      "OPENAI_API_KEY is missing. Public web evidence retrieval is not active yet."
    );
  }

  try {
    const response = await client.responses.parse({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      tools: [
        {
          type: "web_search_preview",
          search_context_size: "medium"
        } as never
      ],
      input: [
        {
          role: "system",
          content: `Search the public web for evidence about distributor candidate ${distributor.name} in ${distributor.countryName}.
Prioritize official company pages such as about, products, brands, partners, leadership, service, contact, and news pages; LinkedIn company pages; official distributor listings or regional partner pages; brand authorization pages; congress or exhibition listings; training or association pages; and official registry/importer clues where available.
Return only public web evidence. Do not invent company claims or URLs.`
        },
        {
          role: "user",
          content: `Distributor: ${distributor.name}
Country: ${distributor.countryName}
Known relevance: ${distributor.relevance}
Need: public web evidence validating cardiovascular relevance, company profile depth, partner/brand traces, access-readiness clues, and visible activity.`
        }
      ],
      text: {
        format: zodTextFormat(countryEvidenceSchema, "distributor_public_web_evidence")
      }
    });

    const parsed = response.output_parsed;
    if (!parsed) {
      return {
        state: "error",
        configured: true,
        sourceLabel: "public web evidence",
        message: "OpenAI returned no structured public web evidence for this distributor.",
        items: []
      };
    }

    return {
      state: "ready",
      configured: true,
      sourceLabel: "public web evidence",
      message: parsed.executiveSummary,
      items: toEvidenceItems(`distributor-web-${distributor.slug}`, parsed.items),
      updatedAt: new Date().toISOString()
    };
  } catch {
    return {
      state: "error",
      configured: true,
      sourceLabel: "public web evidence",
      message: "Public web evidence retrieval failed. Please retry after confirming OpenAI web search access.",
      items: []
    };
  }
}

export async function discoverExternalDistributorCandidates(input: {
  countryName?: string;
  productFocus?: string;
  searchClue?: string;
}): Promise<{
  configured: boolean;
  note: string;
  candidates: ExternalDistributorCandidate[];
}> {
  if (!client) {
    return {
      configured: false,
      note: "OPENAI_API_KEY is missing. External distributor discovery is awaiting public web search connection.",
      candidates: []
    };
  }

  try {
    const response = await client.responses.parse({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      tools: [
        {
          type: "web_search_preview",
          search_context_size: "medium"
        } as never
      ],
      input: [
        {
          role: "system",
          content: `Search the public web for candidate cardiovascular distributors.
Prioritize deep company website pages (about, products, brands, partners, leadership, support, contact, news), LinkedIn company pages, official distributor listings or regional partner pages, brand authorization pages, congress or exhibition listings, association or training activity pages, and official registry/importer clues where visible.
Return only candidates that have at least one useful public web signal.
Do not fabricate names, URLs, or claims.`
        },
        {
          role: "user",
          content: `Country: ${input.countryName ?? "Any"}
Product focus: ${input.productFocus ?? "Cardiovascular OCT"}
Search clue: ${input.searchClue ?? "cardiology, cath lab, OCT"}
Need: build a broader candidate pool with public web evidence and connector-friendly source diversity.`
        }
      ],
      text: {
        format: zodTextFormat(distributorDiscoverySchema, "external_distributor_discovery")
      }
    });

    const parsed = response.output_parsed;
    if (!parsed) {
      return {
        configured: true,
        note: "No structured public web distributor candidates were returned.",
        candidates: []
      };
    }

    return {
      configured: true,
      note: parsed.executiveSummary,
      candidates: parsed.candidates.map((candidate) => ({
        id: makeEvidenceId("external-candidate", `${candidate.name}-${candidate.countryName}`),
        name: candidate.name,
        countryName: candidate.countryName,
        summary: candidate.summary,
        evidence: toEvidenceItems(
          `external-candidate-${candidate.name.toLowerCase().replace(/\s+/g, "-")}`,
          candidate.evidence
        )
      }))
    };
  } catch {
    return {
      configured: true,
      note: "External distributor discovery failed. Please retry after confirming OpenAI web search access.",
      candidates: []
    };
  }
}
