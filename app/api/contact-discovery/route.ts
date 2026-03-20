import { apiError, apiSuccess } from "@/lib/api";
import { discoverContacts } from "@/lib/data";
import { contactDiscoveryRequestSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = contactDiscoveryRequestSchema.safeParse({
    distributorSlug: searchParams.get("distributorSlug")
  });

  if (!parsed.success) {
    return apiError("Invalid contact discovery request.", parsed.error.flatten(), { status: 400 });
  }

  const contacts = await discoverContacts(parsed.data.distributorSlug);
  return apiSuccess({
    total: contacts.length,
    items: contacts
  });
}
