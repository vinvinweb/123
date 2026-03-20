import { GptSearchWorkspace } from "@/components/search/gpt-search-workspace";
import { ActiveFilterBar } from "@/components/ui/active-filter-bar";
import { Card } from "@/components/ui/card";
import { FutureDataModule } from "@/components/ui/future-data-module";
import { PageHeader } from "@/components/ui/page-header";
import { ExportActions } from "@/components/reports/export-actions";
import { getGptHistory, listAllDistributors, listCountries } from "@/lib/data";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";

type SearchPageProps = {
  searchParams?: Promise<{
    mode?: "GENERAL" | "CONTEXT" | "ACTION";
    country?: string;
    distributor?: string;
    prompt?: string;
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const params = (await searchParams) ?? {};
  const [countries, distributors, history] = await Promise.all([listCountries(), listAllDistributors(), getGptHistory()]);
  const chips = [
    params.mode ? `mode=${params.mode}` : null,
    params.country ? `country=${params.country}` : null,
    params.distributor ? `distributor=${params.distributor}` : null
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-10">
      <Card className="bg-white/94">
        <PageHeader
          eyebrow={t("workspace.ai")}
          title={t("search.title")}
          description={t("search.description")}
          badgeLabel={t("search.badge")}
          badgeTone="operator"
          actions={<ExportActions type="operator" extraParams={{ scope: "gpt-context", ...params }} />}
        />
      </Card>
      <ActiveFilterBar title="GPT search context" chips={chips} clearHref="/search" />
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="bg-white/94">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">GPT web search</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">联网问答与结构化输出</h2>
          <p className="mt-3 text-sm leading-7 text-steel">
            OPENAI_API_KEY 存在时，这里会使用 OpenAI Responses API 的 web search 工具回答问题；否则会明确回退到 mock 模式。
          </p>
        </Card>
        <Card className="bg-white/94">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Local seeded data</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">本地记录与规则分析</h2>
          <p className="mt-3 text-sm leading-7 text-steel">
            国家与分销商基础记录仍来自种子数据、已保存记录与规则评分逻辑。这部分不应被误解为实时互联网抓取。
          </p>
        </Card>
        <FutureDataModule
          title="未来分销商情报连接器"
          description="这里将承接更深层的渠道情报连接器，例如授权数据库、展会名录同步或专门的公司情报管道。当前版本尚未接入。"
          stateLabel="awaiting external data connection"
        />
      </section>
      <GptSearchWorkspace
        countries={countries}
        distributors={distributors}
        history={history}
        internetEnabled={Boolean(process.env.OPENAI_API_KEY)}
        initialMode={params.mode}
        initialPrompt={params.prompt}
        initialCountrySlug={params.country}
        initialDistributorSlug={params.distributor}
      />
    </div>
  );
}
