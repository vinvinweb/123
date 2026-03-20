import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { OctAccessIntelligence } from "@/lib/types";

type OctAccessQualificationCardProps = {
  title: string;
  description: string;
  intelligence: OctAccessIntelligence;
};

function toneForInterpretation(value: OctAccessIntelligence["readinessInterpretation"]) {
  if (value === "access-feasible with strong local partner") return "positive" as const;
  if (value === "commercially promising but access-complex") return "warning" as const;
  if (value === "access-feasible but evidence still weak") return "operator" as const;
  return "neutral" as const;
}

export function OctAccessQualificationCard({ title, description, intelligence }: OctAccessQualificationCardProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">OCT Access & Qualification Intelligence</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{description}</p>
        </div>
        <Badge tone={toneForInterpretation(intelligence.readinessInterpretation)}>
          {intelligence.readinessInterpretation}
        </Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Documentation burden</p>
          <p className="mt-2 text-2xl font-semibold capitalize text-ink">{intelligence.qualificationDocumentationBurden}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Required entity roles</p>
          <p className="mt-2 text-2xl font-semibold text-ink">{intelligence.likelyRequiredEntityRoles.length}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Registry-backed signals</p>
          <p className="mt-2 text-2xl font-semibold text-ink">{intelligence.registryEvidenceCount}</p>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm text-steel">Likely bottleneck</p>
          <p className="mt-2 text-sm leading-7 text-ink">{intelligence.likelyBottleneckType}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-sm leading-7 text-ink">{intelligence.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {intelligence.likelyRequiredEntityRoles.map((item) => (
            <Badge key={item} tone="neutral">{item}</Badge>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Importer records</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.importerRecords.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Holder records</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.registrationHolderRecords.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Representative records</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.authorizedRepresentativeRecords.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Qualification depth</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.qualificationDocumentationSignals.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Product / brand clues</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.productBrandSpecificRegulatoryClues.status}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-5">
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Local representation</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.localRepresentationSignals.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Other public-web support</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceDepth.otherPublicWebSupport.status}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Signal strength</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceQuality.signalStrength}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Source specificity</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceQuality.sourceSpecificity}</p>
        </div>
        <div className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
          <p className="text-sm text-steel">Product linkage</p>
          <p className="mt-2 text-lg font-semibold capitalize text-ink">{intelligence.officialSourceQuality.productBrandLinkageConfidence}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Key access barriers</p>
          <div className="mt-4 space-y-3">
            {intelligence.keyAccessBarriers.map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Required partner capabilities</p>
          <div className="mt-4 space-y-3">
            {intelligence.requiredPartnerCapabilities.map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Access-rule depth</p>
          <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
            <p>Importer role strictness: <span className="font-semibold text-ink">{intelligence.importerRoleStrictness}</span></p>
            <p>Registration-holder dependency: <span className="font-semibold text-ink">{intelligence.registrationHolderDependency}</span></p>
            <p>Authorized representative dependency: <span className="font-semibold text-ink">{intelligence.authorizedRepresentativeDependency}</span></p>
            <p>Local legal entity dependence: <span className="font-semibold text-ink">{intelligence.localLegalEntityDependence}</span></p>
            <p>Documentation burden: <span className="font-semibold text-ink">{intelligence.qualificationDocumentationBurden}</span></p>
            <p>Official-source quality: <span className="font-semibold text-ink">{intelligence.officialSourceQuality.summary}</span></p>
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Official-source gaps</p>
          <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
            {intelligence.officialSourceDepth.gaps.length
              ? intelligence.officialSourceDepth.gaps.map((item) => <p key={item}>{item}</p>)
              : <p>Official-source coverage is visible across the main access-rule categories.</p>}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-sm font-semibold text-ink">Qualification and access structure</p>
          <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
            {intelligence.importerRequirements.map((item) => <p key={item}>{item}</p>)}
            {intelligence.registrationHolderRequirements.map((item) => <p key={item}>{item}</p>)}
            {intelligence.authorizedRepresentativeRequirements.map((item) => <p key={item}>{item}</p>)}
            {intelligence.localLegalEntityImplications.map((item) => <p key={item}>{item}</p>)}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-sm font-semibold text-ink">Access-readiness implications and partner mapping</p>
          <p className="mt-4 text-sm leading-7 text-steel">{intelligence.likelyImporterAuthorizationStructure}</p>
          <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
            {intelligence.accessReadinessImplications.map((item) => <p key={item}>{item}</p>)}
            {intelligence.capabilityRequirementReasons.map((item) => <p key={item}>{item}</p>)}
          </div>
        </div>
      </div>
    </Card>
  );
}
