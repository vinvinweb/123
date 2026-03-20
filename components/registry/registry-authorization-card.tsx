import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { RegistryAuthorizationSnapshot } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type RegistryAuthorizationCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  snapshot: RegistryAuthorizationSnapshot;
};

function toneForStatus(status: RegistryAuthorizationSnapshot["readinessStatus"]) {
  if (status === "strong registry-backed readiness") return "positive" as const;
  if (status === "partial registry-backed readiness") return "operator" as const;
  return "warning" as const;
}

export function RegistryAuthorizationCard({
  eyebrow,
  title,
  description,
  snapshot
}: RegistryAuthorizationCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">{eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone={toneForStatus(snapshot.readinessStatus)}>{snapshot.readinessStatus}</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Official entities</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{snapshot.officialEntitiesFound}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Importer-capable</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{snapshot.importerCapableSignals}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Authorization clues</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{snapshot.authorizationHolderClues}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Local representation</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{snapshot.localRepresentationClues}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Registry-backed evidence</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{snapshot.registryBackedEvidenceCount}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Qualification clues</p>
          <p className="mt-2 text-lg font-semibold text-ink">{snapshot.qualificationDocumentationClues}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Product / brand clues</p>
          <p className="mt-2 text-lg font-semibold text-ink">{snapshot.productBrandSpecificClues}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Signal strength</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{snapshot.officialSourceQuality.signalStrength}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Source specificity</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{snapshot.officialSourceQuality.sourceSpecificity}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Access relevance</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{snapshot.officialSourceQuality.accessRelevance}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-sm leading-7 text-ink">{snapshot.summary}</p>
        <p className="mt-3 text-sm leading-7 text-steel">{snapshot.officialSourceQuality.summary}</p>
        <div className="mt-4 space-y-3">
          {snapshot.implications.map((item) => (
            <p key={item} className="text-sm leading-7 text-steel">{item}</p>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Official-source gaps</p>
        <div className="mt-4 space-y-3">
          {snapshot.officialSourceGaps.length ? snapshot.officialSourceGaps.map((item) => (
            <p key={item} className="text-sm leading-7 text-steel">{item}</p>
          )) : (
            <p className="text-sm leading-7 text-steel">No major official-source gap is currently visible.</p>
          )}
        </div>
      </div>

      {snapshot.signals.length ? (
        <div className="mt-6 space-y-4">
          {snapshot.signals.slice(0, 6).map((signal) => (
            <div key={`${signal.entityName}-${signal.sourceLink}`} className="rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{signal.entityName}</p>
                  <p className="mt-1 text-sm text-steel">{signal.roleType} · {signal.countryJurisdiction}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">{signal.sourceFamily}</Badge>
                  <Badge tone="neutral">{signal.officialCategory}</Badge>
                  <Badge tone="neutral">Confidence {signal.confidence}</Badge>
                </div>
              </div>
              <p className="mt-3 text-sm text-steel">
                {signal.relatedProductBrand ?? "Related product / brand not yet visible"} · {formatDate(signal.evidenceDate)}
              </p>
              <p className="mt-2 text-sm leading-7 text-steel">
                {signal.signalStrength} signal · {signal.sourceSpecificity} · {signal.freshness} · {signal.accessRelevance} access relevance · {signal.productBrandLinkageConfidence} product linkage
              </p>
              <a href={signal.sourceLink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-operator underline-offset-4 hover:underline">
                Review official / authorization source
              </a>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
