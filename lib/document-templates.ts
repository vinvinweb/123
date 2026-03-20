import type { Locale } from "@/lib/i18n";
import type { ExportReport, ReportTemplate } from "@/lib/types";

type TemplateLayout = {
  title: string;
  subtitle: string;
};

type DocumentChrome = {
  productName: string;
  packageLabel: string;
  executiveSummary: string;
  scopeSummary: string;
  dataBoundaries: string;
  evidenceAppendix: string;
  reportType: string;
  scopeLabel: string;
  activeFilters: string;
  localCoverage: string;
  publicWebCoverage: string;
  generatedAt: string;
  preparedFrom: string;
  deliverableState: string;
  sourceFamily: string;
  sourceType: string;
  link: string;
  confidence: string;
  noFilters: string;
  footerPage: string;
  appendixSupport: string;
};

const TEMPLATE_LAYOUTS: Record<Locale, Record<ReportTemplate, TemplateLayout>> = {
  zh: {
    "country-detail": {
      title: "国家情报报告",
      subtitle: "目标国家市场进入结论与 OCT 准入准备度"
    },
    "distributor-detail": {
      title: "分销商情报报告",
      subtitle: "分销商适配度、规范主体、官方验证与准入准备度"
    },
    "working-set": {
      title: "工作集情报报告",
      subtitle: "过滤后的渠道工作集、证据支持与覆盖缺口"
    },
    "operator-intelligence": {
      title: "管理层情报报告",
      subtitle: "组合层情报、支持强度与下一步动作"
    },
    "gpt-context": {
      title: "GPT 上下文情报简报",
      subtitle: "问题上下文、范围假设与结构化回答"
    }
  },
  en: {
    "country-detail": {
      title: "Country Intelligence Report",
      subtitle: "Target-country market-entry conclusion and OCT access readiness"
    },
    "distributor-detail": {
      title: "Distributor Intelligence Report",
      subtitle: "Distributor fit, canonical identity, validation, and access readiness"
    },
    "working-set": {
      title: "Working-Set Intelligence Report",
      subtitle: "Filtered channel working set, evidence support, and coverage gaps"
    },
    "operator-intelligence": {
      title: "Operator Intelligence Report",
      subtitle: "Portfolio-level intelligence, support visibility, and next moves"
    },
    "gpt-context": {
      title: "GPT Context Intelligence Brief",
      subtitle: "Prompt context, scope assumptions, and structured intelligence answer"
    }
  }
};

const DOCUMENT_CHROME: Record<Locale, DocumentChrome> = {
  zh: {
    productName: "GLOBAL CV CHANNEL INTELLIGENCE & MARKET ENTRY COPILOT",
    packageLabel: "文档包",
    executiveSummary: "执行摘要",
    scopeSummary: "报告范围",
    dataBoundaries: "数据边界",
    evidenceAppendix: "证据附录",
    reportType: "报告类型",
    scopeLabel: "范围标签",
    activeFilters: "当前过滤条件",
    localCoverage: "本地覆盖",
    publicWebCoverage: "公共网页覆盖",
    generatedAt: "生成时间",
    preparedFrom: "生成来源",
    deliverableState: "交付状态",
    sourceFamily: "来源家族",
    sourceType: "来源类型",
    link: "链接",
    confidence: "置信度",
    noFilters: "无活动过滤条件",
    footerPage: "第",
    appendixSupport: "以下内容为结构化支持附录，按来源家族整理，并保留原始来源身份。"
  },
  en: {
    productName: "GLOBAL CV CHANNEL INTELLIGENCE & MARKET ENTRY COPILOT",
    packageLabel: "Package",
    executiveSummary: "Executive Summary",
    scopeSummary: "Scope Summary",
    dataBoundaries: "Data Boundaries",
    evidenceAppendix: "Evidence Appendix",
    reportType: "Report Type",
    scopeLabel: "Scope Label",
    activeFilters: "Active Filters",
    localCoverage: "Local Coverage",
    publicWebCoverage: "Public Web Coverage",
    generatedAt: "Generated At",
    preparedFrom: "Prepared From",
    deliverableState: "Deliverable State",
    sourceFamily: "Source Family",
    sourceType: "Source Type",
    link: "Link",
    confidence: "Confidence",
    noFilters: "No active filters",
    footerPage: "Page",
    appendixSupport: "The appendix below is structured by source family and preserves original source identity for traceability."
  }
};

const SECTION_TITLE_MAP: Record<Locale, Record<string, string>> = {
  zh: {
    "Executive Summary": "执行摘要",
    "Current Market Entry Position": "当前市场进入判断",
    "OCT Access & Qualification": "OCT 准入与资格要求",
    "Official-source Support and Gaps": "官方来源支持与缺口",
    "Access-rule Depth": "准入规则深度",
    "Required Partner Capabilities": "所需伙伴能力",
    "Access-Readiness Interpretation": "准入准备度解读",
    "Distributor Candidate Coverage": "分销商候选覆盖",
    "Coverage Gap Explanation": "覆盖缺口说明",
    "Public Web Evidence Summary": "公共网页证据摘要",
    "Key Opportunities": "关键机会",
    "Key Risks": "关键风险",
    "Evidence Support Status": "证据支持状态",
    "Suggested Next Actions": "建议下一步动作",
    "Organizational Maturity Signals": "组织成熟度信号",
    "Brand / Partner History": "品牌 / 合作历史",
    "Capability Inference Summary": "能力推断摘要",
    "Commercial Signal Summary": "商业信号摘要",
    "Distributor Fit Snapshot": "分销商适配快照",
    "Candidate Coverage Status": "候选覆盖状态",
    "Key Signals and Clues": "关键信号与线索",
    "Risks / Ambiguities": "风险 / 不确定性",
    "Canonical Company Identity": "规范主体身份",
    "Source Coverage and Source Gaps": "来源覆盖与连接器缺口",
    "Change Since Last Refresh": "自上次刷新以来的变化",
    "Official Validation & Access Readiness": "官方验证与准入准备度",
    "Evidence Appendix Note": "证据附录说明",
    "Portfolio Overview": "组合概览",
    "Strongest Public Web Support": "最强公共网页支持",
    "Sparse Evidence Watchlist": "证据稀疏观察名单",
    "Replacement Opportunity Visibility": "替代机会可见性",
    "Risk / Ambiguity Signals": "风险 / 歧义信号",
    "Recommended Next Moves": "建议下一步动作",
    "Canonical Entity Coverage": "规范实体覆盖",
    "OCT Access Readiness Overview": "OCT 准入准备度总览",
    "Registry-backed Access Readiness Overview": "基于官方来源的准入准备度总览"
  },
  en: {}
};

export function getDocumentTemplateLayout(template: ReportTemplate, locale: Locale): TemplateLayout {
  return TEMPLATE_LAYOUTS[locale][template];
}

export function getDocumentChrome(locale: Locale): DocumentChrome {
  return DOCUMENT_CHROME[locale];
}

export function localizeReportSectionTitle(title: string, locale: Locale) {
  return SECTION_TITLE_MAP[locale][title] ?? title;
}

export function groupAppendixItemsBySourceFamily(report: ExportReport) {
  return (report.appendix ?? []).map((group) => {
    const grouped = new Map<string, typeof group.items>();

    for (const item of group.items) {
      const family = item.sourceFamily ?? item.sourceType;
      const current = grouped.get(family) ?? [];
      current.push(item);
      grouped.set(family, current);
    }

    return {
      title: group.title,
      groups: Array.from(grouped.entries()).map(([sourceFamily, items]) => ({
        sourceFamily,
        items
      }))
    };
  });
}
