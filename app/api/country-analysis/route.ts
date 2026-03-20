import { apiError, apiSuccess } from "@/lib/api";
import { analyzeCountryIntake, getCountry } from "@/lib/data";
import { countryAnalysisCreateSchema, countryAnalysisRequestSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = countryAnalysisRequestSchema.safeParse({
    countrySlug: searchParams.get("countrySlug")
  });

  if (!parsed.success) {
    return apiError("Invalid country analysis request.", parsed.error.flatten(), { status: 400 });
  }

  const country = await getCountry(parsed.data.countrySlug);
  if (!country) {
    return apiError("Country not found.", undefined, { status: 404 });
  }

  return apiSuccess(country);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = countryAnalysisCreateSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("Invalid country intake request.", parsed.error.flatten(), { status: 400 });
  }

  const result = await analyzeCountryIntake(parsed.data);
  return apiSuccess(result);
}
