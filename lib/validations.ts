import { z } from "zod";

export const countryAnalysisRequestSchema = z.object({
  countrySlug: z.string().min(1)
});

export const countryAnalysisCreateSchema = z.object({
  countryName: z.string().min(2),
  productFocus: z.string().min(2),
  marketObjective: z.string().min(5)
});

export const distributorSearchRequestSchema = z.object({
  query: z.string().default(""),
  countrySlug: z.string().optional(),
  productFocus: z.string().optional(),
  searchMode: z.enum(["local", "external"]).default("local")
});

export const distributorScoreRequestSchema = z.object({
  distributorSlug: z.string().min(1)
});

export const contactDiscoveryRequestSchema = z.object({
  distributorSlug: z.string().min(1)
});

export const gptQueryRequestSchema = z.object({
  mode: z
    .string()
    .transform((value) => value.toUpperCase())
    .pipe(z.enum(["GENERAL", "CONTEXT", "ACTION"])),
  prompt: z.string().min(3),
  context: z.record(z.unknown()).optional()
});

export const reportExportRequestSchema = z.object({
  type: z.enum(["country", "distributor", "operator"]),
  id: z.string().optional(),
  format: z.enum(["pdf", "docx", "json"]).default("pdf"),
  scope: z.string().optional(),
  evidenceSupport: z.string().optional(),
  freshness: z.string().optional(),
  replacementWindow: z.string().optional(),
  sourceType: z.string().optional(),
  riskSignal: z.string().optional(),
  country: z.string().optional(),
  distributor: z.string().optional(),
  mode: z.string().optional(),
  prompt: z.string().optional(),
  searchMode: z.string().optional(),
  productFocus: z.string().optional(),
  q: z.string().optional(),
  compare: z.string().optional(),
  decisionState: z.enum(["shortlist", "watch", "exclude"]).optional(),
  savedView: z.string().optional(),
  savedViewTitle: z.string().optional()
});

export const externalEvidenceRequestSchema = z.object({
  entityType: z.enum(["country", "distributor"]),
  slug: z.string().min(1)
});

export const decisionStateMutationSchema = z.object({
  entityType: z.enum(["country", "distributor"]),
  entitySlug: z.string().min(1),
  state: z.enum(["shortlist", "watch", "exclude"]),
  note: z.string().max(240).optional()
});

export const savedViewMutationSchema = z.object({
  title: z.string().min(2).max(120),
  note: z.string().max(240).optional(),
  pageType: z.enum(["countries", "distributors", "operator"]),
  href: z.string().min(1),
  context: z.record(z.string()).default({})
});
