import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ExportActions } from "@/components/reports/export-actions";
import { ReportDocumentShell } from "@/components/reports/report-document-shell";
import { exportReportWithPersistence, ProductDataError, getPersistenceStatusSummary } from "@/lib/data";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";

type ReportsPageProps = {
  searchParams?: Promise<{
    type?: "country" | "distributor" | "operator";
    id?: string;
    format?: "pdf" | "docx" | "json";
    scope?: string;
    evidenceSupport?: string;
    freshness?: string;
    replacementWindow?: string;
    sourceType?: string;
    riskSignal?: string;
    country?: string;
    distributor?: string;
    mode?: string;
    prompt?: string;
    searchMode?: string;
    productFocus?: string;
    q?: string;
    compare?: string;
    decisionState?: "shortlist" | "watch" | "exclude";
    savedView?: string;
    savedViewTitle?: string;
  }>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const params = (await searchParams) ?? {};

  if (!params.type) {
    return <EmptyState title={t("reports.noSelection")} description={t("reports.noSelectionDescription")} eyebrow={t("reports.eyebrow")} />;
  }

  if ((params.type === "country" || params.type === "distributor") && !params.id) {
    return <EmptyState title={t("reports.missingTarget")} description={t("reports.missingTargetDescription")} eyebrow={t("reports.eyebrow")} />;
  }

  let result: Awaited<ReturnType<typeof exportReportWithPersistence>>;
  try {
    result = await exportReportWithPersistence(params.type, params.id, params);
  } catch (error) {
    if (error instanceof ProductDataError) {
      return (
        <EmptyState
          title={t("reports.missingTarget")}
          description={error.message}
          eyebrow={t("reports.eyebrow")}
        />
      );
    }

    return (
      <EmptyState
        title="Report preview is temporarily unavailable"
        description="The current report scope could not be prepared right now. Please confirm the selected entity or saved view context and try again."
        eyebrow={t("reports.eyebrow")}
      />
    );
  }

  const persistenceStatus = await getPersistenceStatusSummary();

  return (
    <div className="space-y-10">
      <Card className="bg-[#101925] text-white">
        <PageHeader
          eyebrow={t("reports.eyebrow")}
          title={result.report.title}
          description={result.report.summary}
          badgeLabel={result.persisted ? t("reports.saved") : t("reports.previewOnly")}
          badgeTone={result.persisted ? "positive" : "warning"}
          actions={
            <div className="flex flex-wrap gap-2">
              <Badge tone={result.mockMode ? "warning" : "operator"}>{result.mockMode ? t("reports.fallback") : t("reports.db")}</Badge>
              <Badge tone="warning">{t("common.evidenceTraceable")}</Badge>
              <Badge tone={persistenceStatus.databaseAvailable ? "positive" : "warning"}>
                {persistenceStatus.databaseAvailable ? "database-backed report history" : "preview and export remain available, history is degraded"}
              </Badge>
            </div>
          }
        />
        <p className="mt-5 max-w-3xl text-sm leading-7 text-white/74">
          {t("reports.previewHelper")} The report preview, PDF export, and Word export use the same current scope, section structure, and evidence boundaries.
        </p>
        <div className="mt-6">
          <ExportActions type={params.type} id={params.id} extraParams={params} />
        </div>
      </Card>

      <Card className="bg-white/96">
        <div className="grid gap-6 lg:grid-cols-[0.82fr,1.18fr]">
          <div className="rounded-[28px] border border-black/[0.05] bg-panel/80 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("reports.sectionMeta")}</p>
            <div className="mt-4 space-y-3 text-sm leading-7 text-ink">
              <p><span className="font-semibold">ID:</span> {result.report.id}</p>
              <p><span className="font-semibold">{t("reports.exportStatus")}:</span> {t("reports.placeholder")}</p>
              <p><span className="font-semibold">Type:</span> {result.report.type}</p>
              <p><span className="font-semibold">Created:</span> {new Date(result.report.createdAt).toLocaleString(locale === "zh" ? "zh-CN" : "en-US")}</p>
            </div>
            <p className="mt-4 text-sm leading-7 text-steel">{t("reports.placeholderDetail")}</p>
            <p className="mt-4 text-sm leading-7 text-steel">
              {persistenceStatus.databaseAvailable
                ? locale === "zh"
                  ? "当前报告范围、预览结构与导出文档保持一致，可作为正式业务交付的预览确认页。"
                  : "The current scope, preview structure, and exported document remain aligned and can be reviewed as a business-deliverable preview."
                : locale === "zh"
                  ? "当前处于降级模式。预览与导出仍可用，但报告历史与部分持久化上下文不会被可靠保存。"
                  : "The product is currently in degraded mode. Preview and export remain available, but report history and some persisted context will not be durably saved."}
            </p>
            <p className="mt-4 text-sm leading-7 text-steel">{t("reports.seededNote")}</p>
            </div>
          <div className="rounded-[28px] border border-black/[0.05] bg-[linear-gradient(180deg,#ffffff_0%,#f7f7f2_100%)] p-7 shadow-[0_10px_30px_rgba(16,34,53,0.05)]">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("reports.documentPreview")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink">{result.report.title}</h2>
            <p className="mt-4 text-sm leading-7 text-steel">{t("reports.documentDescription")}</p>
            <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-steel">{t("reports.sectionSummary")}</p>
              <p className="mt-3 text-sm leading-7 text-ink">{result.report.summary}</p>
            </div>
          </div>
        </div>
      </Card>

      <ReportDocumentShell
        report={result.report}
        locale={locale}
        labels={{
          reportType: t("reports.reportType"),
          scopeLabel: t("reports.scopeLabel"),
          localCoverage: t("reports.localCoverage"),
          publicWebCoverage: t("reports.publicWebCoverage"),
          activeFilters: t("reports.activeFilters"),
          noFilters: t("reports.noFilters"),
          documentPreview: t("reports.documentPreview"),
          appendix: t("reports.appendix"),
          boundaries: t("reports.dataBoundaries"),
          generatedAt: t("reports.generatedAt"),
          template: t("reports.template"),
          deliverableState: t("reports.deliverableState"),
          preparedFrom: t("reports.preparedFrom")
        }}
      />

      <Card>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-semibold text-steel">{t("reports.debugJson")}</summary>
          <pre className="mt-4 overflow-x-auto rounded-[24px] border border-black/[0.04] bg-white p-5 text-xs leading-6 text-ink">
            {JSON.stringify(result.report, null, 2)}
          </pre>
        </details>
      </Card>
    </div>
  );
}
