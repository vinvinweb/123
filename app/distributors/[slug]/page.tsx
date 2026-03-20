import { notFound } from "next/navigation";
import { CompareToggle } from "@/components/decision/compare-toggle";
import { DecisionStateControls } from "@/components/decision/decision-state-controls";
import { DistributorCapabilityIntelligenceCard } from "@/components/distributors/distributor-capability-intelligence-card";
import { CanonicalCompanyCard } from "@/components/distributors/canonical-company-card";
import { RegistryAuthorizationCard } from "@/components/registry/registry-authorization-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ContactPanel } from "@/components/distributors/contact-panel";
import { EvidencePanel } from "@/components/evidence/evidence-panel";
import { PublicWebEvidenceModule } from "@/components/evidence/public-web-evidence-module";
import { ExportActions } from "@/components/reports/export-actions";
import { TrackRecentActivity } from "@/components/workspace/track-recent-activity";
import { ScoreBreakdown } from "@/components/scoring/score-breakdown";
import { translate } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/locale";
import { buildDistributorCapabilityIntelligence } from "@/lib/distributor-enrichment";
import { buildDistributorOfficialValidationSummary, buildDistributorRegistrySnapshot } from "@/lib/registry-intelligence";
import { resolveCanonicalCompaniesForDistributors } from "@/lib/entity-resolution";
import { getDistributor, getNextAction, listDistributorPublicWebEvidence, listDistributors } from "@/lib/data";

export default async function DistributorDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getCurrentLocale();
  const t = (key: string) => translate(locale, key);
  const { slug } = await params;
  const distributor = await getDistributor(slug);
  if (!distributor) notFound();

  const nextAction = await getNextAction(slug, "execution");
  if (!nextAction) notFound();
  const publicWebEvidence = await listDistributorPublicWebEvidence(slug);
  const localEvidence = distributor.evidence.filter((item) => !item.sourceType.startsWith("public web /"));
  const countryDistributors = await listDistributors(distributor.countrySlug);
  const canonicalDistributor = resolveCanonicalCompaniesForDistributors(countryDistributors).items.find((item) => item.slug === slug) ?? distributor;
  const registrySnapshot = buildDistributorRegistrySnapshot(distributor);
  const officialValidation = buildDistributorOfficialValidationSummary(distributor, registrySnapshot);
  const capabilityIntelligence = buildDistributorCapabilityIntelligence(distributor);

  return (
    <div className="space-y-10">
      <TrackRecentActivity storageKey="recentViews" item={{ href: `/distributors/${distributor.slug}`, title: distributor.name, subtitle: "Distributor detail context" }} />
      <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <Card className="bg-white/94">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="execution">{distributor.countryName}</Badge>
                <Badge tone="warning">{t("common.seeded")}</Badge>
                <Badge tone="warning">{t("common.notVerified")}</Badge>
              </div>
              <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] text-ink">{distributor.name}</h1>
            </div>
            <Badge tone={distributor.score.tier.startsWith("A") ? "positive" : "neutral"}>
              {distributor.score.totalScore} · {distributor.score.tier}
            </Badge>
          </div>
          <p className="mt-5 text-base leading-8 text-steel">{distributor.relevance}</p>
          <p className="mt-3 text-sm leading-7 text-steel">{t("common.localSearchOnly")}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Coverage</p>
              <p className="mt-2 text-xl font-semibold text-ink">{distributor.coverage}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Decision structure</p>
              <p className="mt-2 text-xl font-semibold text-ink">{distributor.decisionStructure}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Portfolio fit</p>
              <p className="mt-2 text-sm leading-7 text-ink">{distributor.portfolioSummary}</p>
            </div>
            <div className="rounded-3xl bg-panel p-5">
              <p className="text-sm text-steel">Service readiness</p>
              <p className="mt-2 text-sm leading-7 text-ink">{distributor.serviceSummary}</p>
            </div>
          </div>
          <div className="mt-6">
            <ExportActions type="distributor" id={distributor.slug} extraParams={{ scope: "distributor-detail" }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <CompareToggle slug={distributor.slug} label="Add distributor to compare" basePath="/distributors" />
          </div>
          <div className="mt-4">
            <DecisionStateControls entityType="distributor" entitySlug={distributor.slug} initialState={distributor.decisionState} />
          </div>
        </Card>
        <Card className="bg-[#101925] text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Next best action</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">{nextAction.actionLevel}</h2>
          <div className="mt-6 space-y-3 text-sm leading-8 text-white/84">
            <p><span className="font-semibold text-white">Target:</span> {nextAction.outreachTarget}</p>
            <p><span className="font-semibold text-white">Objective:</span> {nextAction.objective}</p>
            <p><span className="font-semibold text-white">Positioning:</span> {nextAction.positioningAngle}</p>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/60">Validation questions</p>
            <ul className="mt-3 space-y-2 text-sm text-white/82">
              {nextAction.validationQuestions.map((question) => (
                <li key={question}>• {question}</li>
              ))}
            </ul>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <ScoreBreakdown title="Distributor scoring flow" items={distributor.score.breakdown} />
        <div className="space-y-6">
          <Card className="bg-white/96">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Official validation interpretation</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{officialValidation.interpretation}</h3>
            <p className="mt-3 text-sm leading-7 text-steel">{officialValidation.summary}</p>
            <div className="mt-4 space-y-3">
              {officialValidation.implications.map((item) => (
                <p key={item} className="text-sm leading-7 text-steel">{item}</p>
              ))}
            </div>
          </Card>
          <RegistryAuthorizationCard
            eyebrow="Registry & Authorization Intelligence"
            title="Registry & Authorization Fit"
            description="This section shows whether the distributor has strong, partial, weak, or no meaningful official validation for import, registration, authorization, representative structure, and product-linked access readiness relevant to OCT entry."
            snapshot={registrySnapshot}
          />
        </div>
      </section>

      {canonicalDistributor.canonicalCompany ? (
        <CanonicalCompanyCard canonicalCompany={canonicalDistributor.canonicalCompany} />
      ) : null}

      <DistributorCapabilityIntelligenceCard intelligence={capabilityIntelligence} />

      <section>
        <Card className="bg-white/94">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Top strengths</p>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-ink">
                {distributor.score.strengths.map((strength) => (
                  <li key={strength}>• {strength}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Top risks</p>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-ink">
                {distributor.score.risks.map((risk) => (
                  <li key={risk}>• {risk}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="space-y-6">
          {localEvidence.length ? (
            <EvidencePanel
              items={localEvidence}
              eyebrow="Local intelligence evidence"
              title="Seeded and saved distributor evidence"
              description="These items come from local seeded records or previously saved product intelligence. They are shown separately from public web evidence."
            />
          ) : null}
          <PublicWebEvidenceModule
            entityType="distributor"
            slug={slug}
            initial={publicWebEvidence}
            summaryTitle="Distributor public web signal summary"
            summarySubtitle="This summary reflects only publicly retrieved web evidence. It helps interpret external signals without changing the local scoring outcome."
            supportTitle="Distributor conclusion support mapping"
            supportRows={[
              {
                label: "Cardiovascular relevance",
                detail: "Tracks whether public web sources show cardiology, cath lab, imaging, or interventional relevance.",
                keywords: ["cardiology", "cath", "interventional", "imaging", "oct"]
              },
              {
                label: "Partnership or authorization clues",
                detail: "Tracks whether public sources indicate authorization, partnership, or premium-device positioning signals.",
                keywords: ["authorization", "partner", "brand", "distribution", "application"]
              },
              {
                label: "Conflict or ambiguity indicators",
                detail: "Tracks whether public sources suggest incumbent conflict, limited clarity, or selective access.",
                keywords: ["competing", "incumbent", "limited", "selective", "ambigu"]
              }
            ]}
          />
        </div>
        <ContactPanel contacts={distributor.contacts} />
      </section>
    </div>
  );
}
