import { apiError, apiSuccess } from "@/lib/api";
import { getDistributor } from "@/lib/data";
import { distributorScoreRequestSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = distributorScoreRequestSchema.safeParse({
    distributorSlug: searchParams.get("distributorSlug")
  });

  if (!parsed.success) {
    return apiError("Invalid distributor scoring request.", parsed.error.flatten(), { status: 400 });
  }

  const distributor = await getDistributor(parsed.data.distributorSlug);
  if (!distributor) {
    return apiError("Distributor not found.", undefined, { status: 404 });
  }

  return apiSuccess(distributor.score);
}
