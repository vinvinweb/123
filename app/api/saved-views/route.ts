import { apiError, apiSuccess } from "@/lib/api";
import { createSavedView } from "@/lib/data";
import { savedViewMutationSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = savedViewMutationSchema.safeParse(json);

  if (!parsed.success) {
    return apiError("Invalid saved view request.", parsed.error.flatten(), { status: 400 });
  }

  const result = await createSavedView(parsed.data);
  if (!result) {
    return apiError("Saved view could not be stored. Database may be unavailable.", undefined, { status: 503 });
  }

  return apiSuccess(result);
}

