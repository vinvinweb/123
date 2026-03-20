import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CoverageRollupPanel } from "@/components/coverage/coverage-rollup-panel";
import { DiscoveryIterationCard } from "@/components/coverage/discovery-iteration-card";
import { SourceCoverageCard } from "@/components/coverage/source-coverage-card";
import { EvidenceRollupSummary } from "@/components/evidence/evidence-rollup-summary";
import { OperatorSummary } from "@/components/operator/operator-summary";
import { OperatorEvidenceIntelligence } from "@/components/operator/operator-evidence-intelligence";
import { OperatorOctAccessRollup } from "@/components/operator/operator-oct-access-rollup";
import { OfficialValidationSummaryCard } from "@/components/registry/official-validation-summary-card";
import { ExportActions } from "@/components/reports/export-actions";
import { SaveCurrentViewButton } from "@/components/workspace/save-current-view-button";
import { buildCountryCoverageMap } from "@/lib/candidate-coverage";
import { buildDiscoveryIteration, buildDistributorLeadsFromDistributors } from "@/lib/discovery-iteration";
import { buildEvidenceRollups } from "@/lib/evidence-insights";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";
import { buildCountryAccessReadinessRollup } from "@/lib/oct-access-intelligence";
import { summarizeDistributorOfficialValidation } from "@/lib/registry-intelligence";
import { buildCountryRegistrySnapshot } from "@/lib/registry-intelligence";
import { getPersistenceStatusSummary, listAllDistributors, listCountries } from "@/lib/data";

export default async function OperatorPage() {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const [countries, distributors, persistenceStatus] = await Promise.all([listCountries(), listAllDistributors(), getPersistenceStatusSummary()]);
  const focusCountries = countries.slice(0, 3);
  const focusDistributors = distributors.filter((item) => item.score.tier.startsWith("A") || item.score.tier.startsWith("B")).slice(0, 4);
  const cautionItems = distributors.flatMap((item) => item.score.risks.map((risk) => `${item.name}: ${risk}`)).slice(0, 6);
  const evidenceRollups = buildEvidenceRollups(countries, distributors);
  const countryCoverageMap = buildCountryCoverageMap(countries, distributors);
  const strongestCoverageCountries = countries
    .map((country) => ({ slug: country.slug, name: country.name, type: "country" as const, coverage: countryCoverageMap[country.slug] }))
    .sort((left, right) => right.coverage.viableCandidates - left.coverage.viableCandidates)
    .slice(0, 4);
  const weakestCoverageCountries = countries
    .map((country) => ({ slug: country.slug, name: country.name, type: "country" as const, coverage: countryCoverageMap[country.slug] }))
    .sort((left, right) => left.coverage.viableCandidates - right.coverage.viableCandidates)
    .slice(0, 4);
  const weakestCountry = weakestCoverageCountries[0];
  const weakestCountryDistributors = weakestCountry ? distributors.filter((item) => item.countrySlug === weakestCountry.slug) : [];
  const weakestCountryIteration = weakestCountry
    ? buildDiscoveryIteration({
        coverage: weakestCountry.coverage,
        leads: buildDistributorLeadsFromDistributors(weakestCountryDistributors),
        sourceTypesUsed: [
          "local seeded / saved records",
          ...Array.from(new Set(weakestCountryDistributors.flatMap((item) => item.evidence.filter((evidence) => evidence.sourceType.startsWith("public web /")).map((evidence) => evidence.sourceType.replace("public web / ", "")))))
        ],
        externalConfigured: true,
        publicWebEvidenceSparse: weakestCountryDistributors.filter((item) => item.evidence.some((evidence) => evidence.sourceType.startsWith("public web /"))).length < 3,
        authorizationEvidenceLimited: !weakestCountryDistributors.some((item) => item.evidence.some((evidence) => evidence.sourceType.includes("authorization"))),
        likelyMarketConcentration: weakestCountryDistributors.length < 6
      })
    : null;
  const officialValidationSummary = summarizeDistributorOfficialValidation(distributors);
  const accessReadinessRollup = buildCountryAccessReadinessRollup(countries, buildCountryRegistrySnapshot);

  return (
    <div className="space-y-10">
      <OperatorSummary countries={countries} distributors={distributors} />

      <Card className="bg-[#101925] text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">{t("common.operatorView")}</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Strategic portfolio center</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/78">
              Operator view is built for portfolio rollups, blocker visibility, OCT access readiness, and evidence-backed intervention points. Use Workspace for the active shortlist and continue-working flow.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="warning">{t("common.seeded")}</Badge>
              <Badge tone="warning">{t("common.notVerified")}</Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <SaveCurrentViewButton persistenceAvailable={persistenceStatus.databaseAvailable} pageType="operator" defaultTitle="Operator rollup view" />
            <ExportActions type="operator" extraParams={{ scope: "operator-evidence-rollup", sourceType: "public-web" }} />
          </div>
        </div>
      </Card>

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <Card className="bg-white/96">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("common.savedOrDemo")}</p>
              <h2 className="mt-2 text-3xl font-semibold text-ink">Current market-entry focus</h2>
            </div>
            <Badge tone="operator">{t("common.operatorView")}</Badge>
          </div>
          <div className="mt-6 space-y-4">
            {focusCountries.map((country) => (
              <div key={country.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-ink">{country.name}</p>
                    <p className="text-sm text-steel">{country.recommendedEntryMode}</p>
                  </div>
                  <Badge tone={country.priorityTier === "Tier 1" ? "positive" : "neutral"}>
                    {country.priorityTier} · {country.overallScore}
                  </Badge>
                </div>
                <p className="mt-3 text-sm text-steel">{country.executiveSummary}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="bg-panel/70">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Distributor watchlist</p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">Current distributor decision focus</h2>
          <div className="mt-6 space-y-4">
            {focusDistributors.map((distributor) => (
              <div key={distributor.id} className="rounded-3xl border border-ink/10 bg-white px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-ink">{distributor.name}</p>
                    <p className="text-sm text-steel">{distributor.countryName} · {distributor.coverage}</p>
                  </div>
                  <Badge tone={distributor.score.tier.startsWith("A") ? "positive" : "neutral"}>
                    {distributor.score.tier}
                  </Badge>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-3 text-sm text-steel">
                  <p><span className="font-semibold text-ink">Action:</span> {distributor.score.suggestedAction}</p>
                  <p><span className="font-semibold text-ink">Confidence:</span> {distributor.score.confidence}</p>
                  <p><span className="font-semibold text-ink">Replacement window:</span> {distributor.replacementWindowFlag ? "Yes" : "No"}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card className="bg-white/96">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Operator role</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Strategic rollup, blockers, and access-readiness interpretation</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
              This view is designed for portfolio-level judgment: where evidence is strongest, where OCT access remains blocked, where candidate coverage is still narrow, and where operator attention should move next.
            </p>
          </div>
          <Badge tone="operator">Strategic view</Badge>
        </div>
      </Card>

      <EvidenceRollupSummary
        title="Operator public web evidence rollup"
        description="Strategic visibility into refresh freshness, strongest evidence-backed entities, and where operator review should focus before leaning harder on public web support."
        totalPublicWebEvidenceItems={evidenceRollups.totalPublicWebEvidenceItems}
        recentlyRefreshedCountries={evidenceRollups.recentlyRefreshedCountries}
        recentlyRefreshedDistributors={evidenceRollups.recentlyRefreshedDistributors}
        strongestCountries={evidenceRollups.strongestCountries}
        strongestDistributors={evidenceRollups.strongestDistributors}
        weakestCountries={evidenceRollups.weakestCountries}
        weakestDistributors={evidenceRollups.weakestDistributors}
      />

      <OperatorEvidenceIntelligence
        strongestCountries={evidenceRollups.strongestCountries}
        strongestDistributors={evidenceRollups.strongestDistributors}
        weakestCountries={evidenceRollups.weakestCountries}
        weakestDistributors={evidenceRollups.weakestDistributors}
        ambiguitySignals={evidenceRollups.ambiguitySignals}
      />

      <OfficialValidationSummaryCard
        strongOfficialSupport={officialValidationSummary.strongOfficialSupport}
        partialOfficialSupport={officialValidationSummary.partialOfficialSupport}
        weakOfficialSupport={officialValidationSummary.weakOfficialSupport}
        noMeaningfulOfficialValidation={officialValidationSummary.noMeaningfulOfficialValidation}
      />

      <OperatorOctAccessRollup rollup={accessReadinessRollup} />

      <CoverageRollupPanel
        title="Operator candidate coverage view"
        description="This rollup highlights where country-level distributor coverage is broad enough for comparison and where the current pool is still too narrow to support confident decisions."
        strongest={strongestCoverageCountries}
        weakest={weakestCoverageCountries}
      />

      {weakestCountryIteration && weakestCountry ? (
        <>
          <DiscoveryIterationCard
            title={`${weakestCountry.name} low-coverage explanation`}
            description="This operator view surfaces the weakest current country coverage and explains what the product has already done, why the pool remains narrow, and what expansion should happen next."
            iteration={weakestCountryIteration}
          />
          <SourceCoverageCard
            title={`${weakestCountry.name} source coverage`}
            description="This operator-facing source view shows which source and connector families are currently feeding the weakest country pool, and which connector gaps still need expansion before coverage becomes decision-grade."
            sourceCoverage={weakestCountryIteration.sourceCoverage}
          />
        </>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Replacement windows</p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">Where premium pathway displacement looks plausible</h2>
          <div className="mt-6 space-y-4">
            {distributors.filter((item) => item.replacementWindowFlag).map((distributor) => (
              <div key={distributor.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-ink">{distributor.name}</p>
                    <p className="text-sm text-steel">{distributor.countryName}</p>
                  </div>
                  <Badge tone="warning">Replacement window</Badge>
                </div>
                <p className="mt-3 text-sm text-steel">{distributor.score.suggestedAction}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Key caution areas</p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">What needs operator attention</h2>
          <div className="mt-6 space-y-4">
            {cautionItems.map((risk) => (
              <div key={risk} className="rounded-3xl border border-signal/10 bg-signal/5 px-5 py-4 text-sm leading-7 text-ink">
                {risk}
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
