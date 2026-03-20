import { NextResponse } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { updateDecisionState } from "@/lib/data";
import { decisionStateMutationSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = decisionStateMutationSchema.safeParse(json);

  if (!parsed.success) {
    return apiError("Invalid decision-state request.", parsed.error.flatten(), { status: 400 });
  }

  const result = await updateDecisionState(
    parsed.data.entityType,
    parsed.data.entitySlug,
    parsed.data.state,
    parsed.data.note
  );

  if (!result) {
    return apiError("Decision state could not be saved. Database may be unavailable.", undefined, { status: 503 });
  }

  return NextResponse.json(apiSuccess(result));
}

