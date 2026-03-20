import { apiError, apiSuccess } from "@/lib/api";
import { runGptQuery } from "@/lib/data";
import { gptQueryRequestSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = gptQueryRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("Invalid GPT query request.", parsed.error.flatten(), { status: 400 });
  }

  const answer = await runGptQuery(parsed.data.mode, parsed.data.prompt, parsed.data.context);
  return apiSuccess(answer);
}
