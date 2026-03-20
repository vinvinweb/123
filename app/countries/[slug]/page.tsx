import { CompareToggle } from "@/components/decision/compare-toggle";
import { DecisionStateControls } from "@/components/decision/decision-state-controls";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CandidateCoverageCard } from "@/components/coverage/candidate-coverage-card";
import { DiscoveryIterationCard } from "@/components/coverage/discovery-iteration-card";
import { SourceCoverageCard } from "@/components/coverage/source-coverage-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ExportActions } from "@/components/reports/export-actions";
import { TrackRecentActivity } from "@/components/workspace/track-recent-activity";
import { EvidencePanel } from "@/components/evidence/evidence-panel";
import { PublicWebEvidenceModule } from "@/components/evidence/public-web-evidence-module";
import { OctAccessQualificationCard } from "@/components/oct-access/oct-access-qualification-card";
import { RegistryAuthorizationCard } from "@/components/registry/registry-authorization-card";
import { ScoreBreakdown } from "@/components/scoring/score-breakdown";
import { buildDistributorCoverageSummary } from "@/lib/candidate-coverage";
import { buildDiscoveryIteration, buildDistributorLeadsFromDistributors } from "@/lib/discovery-iteration";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";
import { buildOctAccessIntelligence } from "@/lib/oct-access-intelligence";
import { buildCountryRegistrySnapshot } from "@/lib/registry-intelligence";
import { listCountryPublicWebEvidence, listDistributors, getCountry } from "@/lib/data";

export default async function CountryAnalysisPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const { slug } = await params;
  const country = await getCountry(slug);
  if (!country) notFound();

  const distributors = await listDistributors(slug);
  const publicWebEvidence = await listCountryPublicWebEvidence(slug);
  const localEvidence = country.evidence.filter((item) => !item.sourceType.startsWith("public web /"));
  const registrySnapshot = buildCountryRegistrySnapshot(country);
  const octAccess = buildOctAccessIntelligence(country, registrySnapshot);
  const candidateCoverage = buildDistributorCoverageSummary(distributors, {
    marketConcentrationPossible: distributors.length < 6,
    externalEvidenceSparse: publicWebEvidence.items.length < 3
  });
  const discoveryIteration = buildDiscoveryIteration({
    coverage: candidateCoverage,
    leads: buildDistributorLeadsFromDistributors(distributors),
    sourceTypesUsed: [
      "local seeded / saved records",
      ...Array.from(new Set(publicWebEvidence.items.map((item) => item.sourceType.replace("public web / ", ""))))
    ],
    externalConfigured: publicWebEvidence.configured,
    publicWebEvidenceSparse: publicWebEvidence.items.length < 3,
    authorizationEvidenceLimited: !publicWebEvidence.items.some((item) => item.sourceType.includes("authorization")),
    likelyMarketConcentration: distributors.length < 6
  });

  return (
    <div className="space-y-10">
      <TrackRecentActivity storageKey="recentViews" item={{ href: `/countries/${country.slug}`, title: country.name, subtitle: "Country detail context" }} />
      <section className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <Card className="bg-white/94">
          <div className="flex flex-wrap gap-2">
            <Badge tone="execution">{t("common.executionView")}</Badge>
            <Badge tone="warning">{t("common.seeded")}</Badge>
            <Badge tone="warning">{t("common.notVerified")}</Badge>
          </div>
          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] text-ink">{country.name}</h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-steel">{country.executiveSummary}</p>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{t("common.demoExplainer")}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">{t("common.score")}</p>
              <p className="mt-2 text-4xl font-semibold text-ink">{country.overallScore}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Access readiness</p>
              <p className="mt-2 text-xl font-semibold text-ink">{octAccess.readinessInterpretation}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">{t("common.entryMode")}</p>
              <p className="mt-2 text-xl font-semibold text-ink">{country.recommendedEntryMode}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">{t("common.leadMotion")}</p>
              <p className="mt-2 text-xl font-semibold text-ink">{country.leadMotion}</p>
            </div>
          </div>
          <div className="mt-6">
            <ExportActions type="country" id={country.slug} extraParams={{ scope: "country-detail" }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <CompareToggle slug={country.slug} label="Add country to compare" basePath="/countries" />
          </div>
          <div className="mt-4">
            <DecisionStateControls entityType="country" entitySlug={country.slug} initialState={country.decisionState} />
          </div>
        </Card>
        <Card className="bg-[#101925] text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">{t("common.preview")}</p>
          <div className="mt-6 space-y-4 text-sm leading-8 text-white/84">
            <p><span className="font-semibold text-white">Target-country conclusion:</span> {country.recommendedEntryMode} with {country.leadMotion.toLowerCase()} as the lead motion.</p>
            <p><span className="font-semibold text-white">Access interpretation:</span> {octAccess.readinessInterpretation}</p>
            <p><span className="font-semibold text-white">Replacement window:</span> {country.replacementWindowFlag ? "Visible" : "Limited"}</p>
            <p><span className="font-semibold text-white">Likely bottleneck:</span> {octAccess.likelyBottleneckType}</p>
            <p><span className="font-semibold text-white">Partner capabilities:</span> {octAccess.requiredPartnerCapabilities.slice(0, 3).join(", ")}</p>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <ScoreBreakdown title="Country scoring rubric" items={country.scoreBreakdown} />
        <CandidateCoverageCard
          title={`${country.name} distributor candidate coverage`}
          description="This section tracks whether the current distributor pool is broad enough for decision support. A small retained shortlist should not be treated as full country coverage."
          coverage={candidateCoverage}
        />
      </section>

      <DiscoveryIterationCard
        title={`${country.name} discovery iteration`}
        description="This section explains what the product has already done to expand the country-level distributor pool, what remains missing, and what the next discovery pass should focus on."
        iteration={discoveryIteration}
      />

      <SourceCoverageCard
        title={`${country.name} source coverage`}
        description="This section shows which source families and connector layers are currently contributing to the country-level candidate pool, and which connector families still look weak, sparse, or not yet implemented."
        sourceCoverage={discoveryIteration.sourceCoverage}
      />

      <RegistryAuthorizationCard
        eyebrow="Registry & Authorization Intelligence"
        title="Registry & Authorization Snapshot"
        description="This snapshot summarizes official entities, importer-capable signals, authorization-holder clues, and local representation clues relevant to OCT access and qualification readiness."
        snapshot={registrySnapshot}
      />

      <OctAccessQualificationCard
        title="OCT Access & Qualification"
        description="This section frames target-country OCT access as a structured intelligence question: what barriers exist, what entity roles are likely required, what partner capability matters most, and how ready the access path currently looks."
        intelligence={octAccess}
      />

      <section>
        <Card className="bg-white/94">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{t("common.savedOrDemo")}</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink">Candidate partners in {country.name}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            The list below shows current retained candidates, not a claim that the country is already fully covered. Use the coverage module above to judge whether the pool is decision-grade.
          </p>
          {distributors.length ? (
            <div className="mt-6 space-y-4">
              {distributors.map((distributor) => (
                <div key={distributor.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Link href={`/distributors/${distributor.slug}`} className="text-lg font-semibold text-ink underline-offset-4 hover:underline">
                        {distributor.name}
                      </Link>
                      <p className="text-sm text-steel">{distributor.coverage}</p>
                    </div>
                    <Badge tone={distributor.score.tier.startsWith("A") ? "positive" : "neutral"}>
                      {distributor.score.totalScore} · {distributor.score.tier}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm text-steel">{distributor.relevance}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState title={t("common.noDistributors")} description={t("common.noDistributorsDescription")} eyebrow={t("common.localDemoOnly")} />
            </div>
          )}
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr,1.05fr]">
          {localEvidence.length ? (
            <EvidencePanel
              items={localEvidence}
              eyebrow="Local analysis evidence"
            title="Seeded and saved evidence"
            description="These items come from seeded records, saved analysis, or intake-related business context already stored in the product."
          />
          ) : null}
        <PublicWebEvidenceModule
          entityType="country"
          slug={slug}
          initial={publicWebEvidence}
          summaryTitle="Country public web signal summary"
          summarySubtitle="This summary only reflects public web evidence. It does not replace the local rule-based country score or executive analysis."
          supportTitle="Country conclusion support mapping"
          supportRows={[
            {
              label: "Market access and education readiness",
              detail: "Tracks whether public web sources show official, congress, training, or association activity that reinforces a clinically serious market.",
              keywords: ["official", "congress", "training", "association", "cardiology"]
            },
            {
              label: "Possible entry opportunity",
              detail: "Tracks whether public sources suggest visible channels, events, or partner activity that could support entry timing.",
              keywords: ["exhibition", "event", "partner", "distribution", "training"]
            },
            {
              label: "Replacement or competitive tension",
              detail: "Tracks whether public sources hint at incumbent presence, selective access, or competitive complexity.",
              keywords: ["incumbent", "competing", "selective", "limited", "premium"]
            }
          ]}
        />
      </section>
    </div>
  );
}
