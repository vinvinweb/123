import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { countryMarketScanPrompt } from "@/lib/prompts/country-market-scan";
import { distributorSearchPrompt } from "@/lib/prompts/distributor-search";
import { nextBestActionPrompt } from "@/lib/prompts/next-best-action";
import type { GptQuery, QueryMode } from "@/lib/types";

const promptMap: Record<QueryMode, string> = {
  GENERAL: distributorSearchPrompt,
  CONTEXT: countryMarketScanPrompt,
  ACTION: nextBestActionPrompt
};

const gptStructuredResponseSchema = z.object({
  executiveSummary: z.string(),
  evidenceBasedAnswer: z.string(),
  recommendedAction: z.string(),
  cautionNotes: z.array(z.string())
});

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  : null;

export async function runOpenAIPlaceholder(
  mode: QueryMode,
  prompt: string,
  context?: Record<string, unknown>
): Promise<GptQuery> {
  const basePrompt = mode === "ACTION" ? nextBestActionPrompt : promptMap[mode];
  const contextHint = context ? `Context keys: ${Object.keys(context).join(", ")}` : "No structured context.";

  return {
    id: `gpt-${mode.toLowerCase()}-${prompt.length}`,
    mode,
    prompt,
    answer: {
      executiveSummary: "Mock GPT response in use because OPENAI_API_KEY is not configured.",
      evidenceBasedAnswer:
        "The application is preserving structured output shape so the GPT workspace remains usable without introducing unsupported conclusions.",
      recommendedAction:
        mode === "ACTION"
          ? "Use the mock answer for UI validation, then configure the OpenAI Responses API for live strategic search."
          : "Use this as a placeholder and validate conclusions against seeded evidence panels.",
      cautionNotes: [basePrompt.trim(), contextHint, "This answer is mock-generated and should not be treated as live market intelligence."]
    },
    confidence: 61
  };
}

export async function runOpenAIQuery(
  mode: QueryMode,
  prompt: string,
  context?: Record<string, unknown>
): Promise<GptQuery> {
  if (!client) {
    return runOpenAIPlaceholder(mode, prompt, context);
  }

  try {
    const systemPrompt = `${promptMap[mode].trim()}

Return a serious B2B intelligence response for Vivolight.
Do not invent unsupported conclusions.
Use cautious language when evidence is weak.
`;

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
          content: systemPrompt
        },
        {
          role: "user",
          content: `User prompt: ${prompt}\nContext: ${JSON.stringify(context ?? {}, null, 2)}`
        }
      ],
      text: {
        format: zodTextFormat(gptStructuredResponseSchema, "gpt_query_response")
      }
    });

    const parsed = response.output_parsed;
    if (!parsed) {
      return runOpenAIPlaceholder(mode, prompt, context);
    }

    return {
      id: response.id,
      mode,
      prompt,
      answer: parsed,
      confidence: 78
    };
  } catch {
    return runOpenAIPlaceholder(mode, prompt, context);
  }
}
