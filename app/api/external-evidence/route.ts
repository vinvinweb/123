import { apiError, apiSuccess } from "@/lib/api";
import { listCountryPublicWebEvidence, listDistributorPublicWebEvidence, refreshCountryPublicWebEvidence, refreshDistributorPublicWebEvidence } from "@/lib/data";
import { externalEvidenceRequestSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = externalEvidenceRequestSchema.safeParse({
    entityType: searchParams.get("entityType"),
    slug: searchParams.get("slug")
  });

  if (!parsed.success) {
    return apiError("Invalid external evidence request.", parsed.error.flatten(), { status: 400 });
  }

  const result =
    parsed.data.entityType === "country"
      ? await listCountryPublicWebEvidence(parsed.data.slug)
      : await listDistributorPublicWebEvidence(parsed.data.slug);

  return apiSuccess(result);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = externalEvidenceRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("Invalid external evidence refresh request.", parsed.error.flatten(), { status: 400 });
  }

  const result =
    parsed.data.entityType === "country"
      ? await refreshCountryPublicWebEvidence(parsed.data.slug)
      : await refreshDistributorPublicWebEvidence(parsed.data.slug);

  return apiSuccess(result);
}
