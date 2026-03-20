import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { exportReport, ProductDataError } from "@/lib/data";
import { renderReportDocument } from "@/lib/document-renderer";
import { reportExportRequestSchema } from "@/lib/validations";

function getLocaleFromCookie(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  return cookie.includes("locale=en") ? "en" : "zh";
}

function sanitizeFilename(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = reportExportRequestSchema.safeParse({
    type: searchParams.get("type"),
    id: searchParams.get("id") ?? undefined,
    format: searchParams.get("format") ?? undefined,
    scope: searchParams.get("scope") ?? undefined,
    evidenceSupport: searchParams.get("evidenceSupport") ?? undefined,
    freshness: searchParams.get("freshness") ?? undefined,
    replacementWindow: searchParams.get("replacementWindow") ?? undefined,
    sourceType: searchParams.get("sourceType") ?? undefined,
    riskSignal: searchParams.get("riskSignal") ?? undefined,
    country: searchParams.get("country") ?? undefined,
    distributor: searchParams.get("distributor") ?? undefined,
    mode: searchParams.get("mode") ?? undefined,
    prompt: searchParams.get("prompt") ?? undefined,
    searchMode: searchParams.get("searchMode") ?? undefined,
    productFocus: searchParams.get("productFocus") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    compare: searchParams.get("compare") ?? undefined,
    decisionState: searchParams.get("decisionState") ?? undefined,
    savedView: searchParams.get("savedView") ?? undefined,
    savedViewTitle: searchParams.get("savedViewTitle") ?? undefined
  });

  if (!parsed.success) {
    return apiError("Invalid report export request.", parsed.error.flatten(), { status: 400 });
  }

  try {
    const report = await exportReport(parsed.data.type, parsed.data.id, parsed.data);
    const format = parsed.data.format;

    if (format === "json") {
      return new NextResponse(JSON.stringify(report, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="${report.id}.json"`
        }
      });
    }

    const locale = getLocaleFromCookie(request);
    const content = await renderReportDocument(report, format, locale);
    const body = Buffer.from(content);
    const filename = sanitizeFilename(`${report.title}-${format}`);

    return new NextResponse(body, {
      headers: {
        "Content-Type":
          format === "pdf"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}.${format}"`
      }
    });
  } catch (error) {
    if (error instanceof ProductDataError) {
      return apiError(error.message, { code: error.code }, { status: error.code === "REPORT_SOURCE_NOT_FOUND" ? 404 : 400 });
    }

    return apiError("The report export could not be completed right now. Please confirm the report scope and try again.", undefined, { status: 503 });
  }
}
