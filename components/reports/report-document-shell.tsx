import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { groupAppendixItemsBySourceFamily, localizeReportSectionTitle } from "@/lib/document-templates";
import type { ExportReport } from "@/lib/types";

type ReportDocumentShellProps = {
  report: ExportReport;
  locale: "zh" | "en";
  labels: {
    reportType: string;
    scopeLabel: string;
    localCoverage: string;
    publicWebCoverage: string;
    activeFilters: string;
    noFilters: string;
    documentPreview: string;
    appendix: string;
    boundaries: string;
    generatedAt: string;
    template: string;
    deliverableState: string;
    preparedFrom: string;
  };
};

export function ReportDocumentShell({ report, locale, labels }: ReportDocumentShellProps) {
  const formatLocale = locale === "zh" ? "zh-CN" : "en-US";
  const appendixGroups = groupAppendixItemsBySourceFamily(report);

  return (
    <Card className="overflow-hidden bg-[#f8f8f4] p-0 shadow-[0_32px_100px_rgba(15,23,42,0.08)]">
      <div className="border-b border-black/[0.06] bg-[linear-gradient(180deg,#ffffff_0%,#f7f7f1_100%)] px-8 py-10 md:px-12 md:py-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-steel">{labels.documentPreview}</p>
        <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-ink md:text-5xl">{report.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-steel">{report.summary}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Badge tone="operator">{report.documentMeta.packageLabel}</Badge>
          <Badge tone="warning">{report.documentMeta.deliverableState}</Badge>
          <Badge tone="neutral">{new Date(report.createdAt).toLocaleString(formatLocale)}</Badge>
        </div>
      </div>

      <div className="grid gap-0 border-b border-black/[0.06] lg:grid-cols-[0.9fr,1.1fr]">
        <div className="border-b border-black/[0.06] px-8 py-8 lg:border-b-0 lg:border-r lg:px-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.generatedAt}</p>
          <p className="mt-3 text-sm leading-7 text-ink">{new Date(report.scope.generatedAt).toLocaleString(formatLocale)}</p>

          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.template}</p>
          <p className="mt-3 text-sm leading-7 text-ink">{report.template}</p>

          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.preparedFrom}</p>
          <p className="mt-3 text-sm leading-7 text-ink">{report.documentMeta.preparedFrom}</p>

          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.deliverableState}</p>
          <p className="mt-3 text-sm leading-7 text-steel">{report.documentMeta.deliverableState}</p>
        </div>

        <div className="px-8 py-8 lg:px-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.reportType}</p>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">{report.scope.reportType}</p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-black/[0.05] bg-white/90 p-5">
              <p className="text-sm text-steel">{labels.scopeLabel}</p>
              <p className="mt-2 text-base font-semibold text-ink">{report.scope.scopeLabel}</p>
            </div>
            <div className="rounded-[24px] border border-black/[0.05] bg-white/90 p-5">
              <p className="text-sm text-steel">{labels.localCoverage}</p>
              <p className="mt-2 text-sm leading-7 text-ink">{report.scope.localCoverage}</p>
            </div>
            <div className="rounded-[24px] border border-black/[0.05] bg-white/90 p-5 md:col-span-2">
              <p className="text-sm text-steel">{labels.publicWebCoverage}</p>
              <p className="mt-2 text-sm leading-7 text-ink">{report.scope.publicWebCoverage}</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-steel">{labels.activeFilters}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {report.scope.activeFilters.length ? report.scope.activeFilters.map((item) => (
                <Badge key={item} tone="operator">{item}</Badge>
              )) : (
                <Badge tone="neutral">{labels.noFilters}</Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-black/[0.06] px-8 py-8 md:px-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.boundaries}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {report.scope.dataBoundaries.map((item) => (
            <div key={item} className="rounded-[24px] border border-black/[0.05] bg-white/85 p-5 text-sm leading-7 text-steel">
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-0">
        {report.sections.map((section, index) => (
          <section
            key={section.title}
            className="border-b border-black/[0.06] px-8 py-10 last:border-b-0 md:px-12 md:py-12"
          >
            <div className="grid gap-8 lg:grid-cols-[160px,1fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">
                  {section.eyebrow ?? `Section ${String(index + 1).padStart(2, "0")}`}
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink">{localizeReportSectionTitle(section.title, locale)}</h2>
                <p className="mt-4 max-w-3xl text-base leading-8 text-ink">{section.body}</p>
                {section.bullets?.length ? (
                  <ul className="mt-6 space-y-3">
                    {section.bullets.map((item) => (
                      <li
                        key={item}
                        className="rounded-[22px] border border-black/[0.05] bg-white/90 px-5 py-4 text-sm leading-7 text-steel"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </section>
        ))}
      </div>

      {appendixGroups.length ? (
        <div className="border-t border-black/[0.06] bg-[#f2f3ee] px-8 py-10 md:px-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-steel">{labels.appendix}</p>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            {locale === "zh"
              ? "以下附录按来源家族整理，保留原始来源名称、链接、摘要与置信度，便于执行层快速复核。"
              : "The appendix below is grouped by source family and preserves source names, links, summaries, and confidence for quick executive review."}
          </p>
          <div className="mt-6 space-y-5">
            {appendixGroups.map((group) => (
              <div key={group.title} className="rounded-[28px] border border-black/[0.05] bg-white/92 p-6">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">{group.title}</h3>
                <div className="mt-5 space-y-6">
                  {group.groups.map((familyGroup) => (
                    <div key={`${group.title}-${familyGroup.sourceFamily}`} className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-steel">{familyGroup.sourceFamily}</p>
                        <Badge tone="neutral">{familyGroup.items.length}</Badge>
                      </div>
                      {familyGroup.items.map((item) => (
                        <div key={`${group.title}-${familyGroup.sourceFamily}-${item.sourceName}-${item.url}`} className="rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
                          <p className="font-semibold text-ink">{item.sourceName}</p>
                          <p className="mt-1 text-sm text-steel">
                            {new Date(item.date).toLocaleDateString(formatLocale)}
                            {typeof item.confidence === "number" ? ` · ${locale === "zh" ? "置信度" : "Confidence"} ${item.confidence}%` : ""}
                          </p>
                          <p className="mt-3 text-sm leading-7 text-steel">{item.summary}</p>
                          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-steel/90">
                            {item.sourceType}
                          </p>
                          <a className="mt-3 block text-sm text-ink underline decoration-black/20 underline-offset-4" href={item.url} target="_blank" rel="noreferrer">
                            {item.url}
                          </a>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
