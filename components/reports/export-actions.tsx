"use client";

import { useState, useTransition } from "react";
import { LinkButton, Button } from "@/components/ui/button";
import { useLanguage } from "@/components/layout/language-provider";
import { readApiErrorMessage } from "@/lib/product-state";

type ExportActionsProps = {
  type: "country" | "distributor" | "operator";
  id?: string;
  extraParams?: Record<string, string | undefined>;
};

export function ExportActions({ type, id, extraParams }: ExportActionsProps) {
  const { t } = useLanguage();
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const buildHref = (base: "/reports" | "/api/report-export", format?: "pdf" | "docx") => {
    const params = new URLSearchParams();
    params.set("type", type);
    if (id) params.set("id", id);
    if (format) params.set("format", format);
    Object.entries(extraParams ?? {}).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    return `${base}?${params.toString()}`;
  };

  const href = buildHref("/reports");
  const pdfHref = buildHref("/api/report-export", "pdf");
  const wordHref = buildHref("/api/report-export", "docx");

  function download(format: "pdf" | "docx") {
    const exportHref = format === "pdf" ? pdfHref : wordHref;

    startTransition(async () => {
      setMessage("");
      const response = await fetch(exportHref);

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setMessage(
          readApiErrorMessage(
            payload,
            format === "pdf"
              ? "PDF export is temporarily unavailable."
              : "Word export is temporarily unavailable."
          )
        );
        return;
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const disposition = response.headers.get("Content-Disposition") ?? "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] ?? `report.${format}`;
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(objectUrl);
      setMessage(format === "pdf" ? "PDF report is ready." : "Word report is ready.");
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <LinkButton href={href} variant="primary">
          {t("reports.preview")}
        </LinkButton>
        <Button type="button" variant="secondary" onClick={() => download("pdf")} disabled={isPending}>
          {isPending ? `${t("reports.exportPdf")}...` : t("reports.exportPdf")}
        </Button>
        <Button type="button" variant="secondary" onClick={() => download("docx")} disabled={isPending}>
          {isPending ? `${t("reports.exportWord")}...` : t("reports.exportWord")}
        </Button>
      </div>
      {message ? <p className="text-xs leading-6 text-steel">{message}</p> : <p className="text-xs leading-6 text-steel">Exports follow the current report scope, active filters, and working context.</p>}
    </div>
  );
}
