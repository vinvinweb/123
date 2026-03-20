import Link from "next/link";
import { CoverageRollupPanel } from "@/components/coverage/coverage-rollup-panel";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { CountryAnalysisWorkspace } from "@/components/countries/country-analysis-workspace";
import { DistributorCard } from "@/components/distributors/distributor-card";
import { EvidenceRollupSummary } from "@/components/evidence/evidence-rollup-summary";
import { buildCountryCoverageMap } from "@/lib/candidate-coverage";
import { buildEvidenceRollups } from "@/lib/evidence-insights";
import { listAllDistributors, listCountries } from "@/lib/data";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";

export default async function HomePage() {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const [countries, distributors] = await Promise.all([listCountries(), listAllDistributors()]);
  const focusCountry = countries[0];
  const focusDistributors = distributors.slice(0, 3);
  const evidenceRollups = buildEvidenceRollups(countries, distributors);
  const countryCoverageMap = buildCountryCoverageMap(countries, distributors);
  const strongestCoverageCountries = countries
    .map((country) => ({ slug: country.slug, name: country.name, type: "country" as const, coverage: countryCoverageMap[country.slug] }))
    .sort((left, right) => right.coverage.viableCandidates - left.coverage.viableCandidates)
    .slice(0, 3);
  const weakestCoverageCountries = countries
    .map((country) => ({ slug: country.slug, name: country.name, type: "country" as const, coverage: countryCoverageMap[country.slug] }))
    .sort((left, right) => left.coverage.viableCandidates - right.coverage.viableCandidates)
    .slice(0, 3);

  return (
    <div className="space-y-12">
      <section className="grid gap-6 lg:grid-cols-[1.35fr,0.65fr]">
        <Card className="overflow-hidden bg-[#101925] text-white">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.11),transparent_30%)]" />
          <PageHeader
            eyebrow={t("home.eyebrow")}
            title={t("home.title")}
            description={t("home.description")}
            badgeLabel="MVP"
            badgeTone="operator"
            actions={
              <>
                <LinkButton href={`/countries/${focusCountry.slug}`} variant="inverse">
                  {t("home.primary")}
                </LinkButton>
                <LinkButton href="/distributors" variant="ghost" className="border border-white/12 text-white hover:bg-white/8 hover:text-white">
                  {t("home.secondary")}
                </LinkButton>
              </>
            }
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
              <p className="text-sm text-white/58">{t("home.marketFocus")}</p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{focusCountry.name}</p>
            </div>
            <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
              <p className="text-sm text-white/58">Current market-entry tier</p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{focusCountry.priorityTier}</p>
            </div>
            <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
              <p className="text-sm text-white/58">{t("home.entryMode")}</p>
              <p className="mt-3 text-xl font-semibold tracking-[-0.03em]">{focusCountry.recommendedEntryMode}</p>
            </div>
          </div>
        </Card>
        <div className="grid gap-6">
          <StatCard label="Markets in scope" value={`${countries.length}`} detail="Seeded market records are ready for internal walkthrough and structured country review." />
          <StatCard label="Current distributor focus" value={`${distributors.filter((item) => item.score.tier.startsWith("A")).length}`} detail="Top distributors remain explainable through score breakdowns, risks, and evidence panels." />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-4">
        <StatCard label="Replacement windows" value={`${distributors.filter((item) => item.replacementWindowFlag).length}`} detail="Visible partner opportunities against incumbent premium pathways." />
        <StatCard label="Evidence items" value={`${distributors.reduce((sum, item) => sum + item.evidence.length, 0) + countries.reduce((sum, item) => sum + item.evidence.length, 0)}`} detail="Every key claim remains linked to source, grade, and confidence." />
        <StatCard label="Execution mode" value="Live" detail="Country research, distributor discovery, scoring, contact views, and GPT search." />
        <StatCard label="Operator mode" value="Live" detail="Portfolio roll-up, risk visibility, and export-ready reporting." />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">What this product does</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">Turn fragmented market signals into decision-ready intelligence</h2>
          <p className="mt-4 text-sm leading-7 text-steel">
            Use country analysis, distributor discovery, official-source depth, public web evidence, and report generation in one operating workflow.
          </p>
        </Card>
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Current working context</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">{focusCountry.name}</h2>
          <p className="mt-4 text-sm leading-7 text-steel">
            The current market-entry focus is framed around {focusCountry.recommendedEntryMode.toLowerCase()} with {focusCountry.priorityTier.toLowerCase()} access complexity and evidence-linked next actions.
          </p>
        </Card>
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">What to do next</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">Move from intelligence to working decision context</h2>
          <p className="mt-4 text-sm leading-7 text-steel">
            Start with a country, expand distributor coverage, compare candidates, then save the working view or export a structured report package.
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Current market-entry focus</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink">{focusCountry.name}</h2>
          <p className="mt-4 text-sm leading-8 text-steel">{focusCountry.executiveSummary}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Overall score</p>
              <p className="mt-2 text-4xl font-semibold text-ink">{focusCountry.overallScore}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Entry mode</p>
              <p className="mt-2 text-xl font-semibold text-ink">{focusCountry.recommendedEntryMode}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Current distributor focus</p>
              <h2 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-ink">Distributor candidates ready for decision review</h2>
            </div>
            <Link href="/distributors" className="text-sm font-semibold text-operator underline-offset-4 hover:underline">View all</Link>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {focusDistributors.map((distributor) => (
              <DistributorCard key={distributor.id} distributor={distributor} />
            ))}
          </div>
        </Card>
      </section>

      <EvidenceRollupSummary
        title="Public web evidence rollup"
        description="A 10-second view of what has been refreshed, where public web support is strongest, and which entities still need verification before broader operator confidence."
        totalPublicWebEvidenceItems={evidenceRollups.totalPublicWebEvidenceItems}
        recentlyRefreshedCountries={evidenceRollups.recentlyRefreshedCountries}
        recentlyRefreshedDistributors={evidenceRollups.recentlyRefreshedDistributors}
        strongestCountries={evidenceRollups.strongestCountries}
        strongestDistributors={evidenceRollups.strongestDistributors}
        weakestCountries={evidenceRollups.weakestCountries}
        weakestDistributors={evidenceRollups.weakestDistributors}
      />

      <CoverageRollupPanel
        title="Country candidate coverage"
        description="A compact view of where the distributor pool is broad enough for meaningful comparison and where the current pool is still too narrow to treat as well covered."
        strongest={strongestCoverageCountries}
        weakest={weakestCoverageCountries}
      />

      <Card className="bg-white/96">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Primary working paths</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Countries, distributors, workspace, reports</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
              Countries frame market-entry and OCT access. Distributors deepen partner validation. Workspace keeps decision context moving. Reports package the current scope into an export-ready deliverable.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/countries" variant="secondary">Countries</LinkButton>
            <LinkButton href="/distributors" variant="secondary">Distributors</LinkButton>
            <LinkButton href="/workspace" variant="secondary">Workspace</LinkButton>
            <LinkButton href="/reports?type=operator&scope=operator-evidence-rollup" variant="secondary">Reports</LinkButton>
          </div>
        </div>
      </Card>

      <CountryAnalysisWorkspace countries={countries} compact />
    </div>
  );
}
