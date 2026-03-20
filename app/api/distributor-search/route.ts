import { apiError, apiSuccess } from "@/lib/api";
import { runDistributorSearchFlow } from "@/lib/data";
import { distributorSearchRequestSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = distributorSearchRequestSchema.safeParse({
    query: searchParams.get("query") ?? "",
    countrySlug: searchParams.get("countrySlug") ?? undefined,
    productFocus: searchParams.get("productFocus") ?? undefined,
    searchMode: searchParams.get("searchMode") ?? undefined
  });

  if (!parsed.success) {
    return apiError("Invalid distributor search request.", parsed.error.flatten(), { status: 400 });
  }

  const result = await runDistributorSearchFlow(
    parsed.data.query,
    parsed.data.countrySlug,
    parsed.data.productFocus,
    parsed.data.searchMode
  );
  return apiSuccess(result);
}
