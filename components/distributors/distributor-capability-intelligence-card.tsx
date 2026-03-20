import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CapabilityInferenceStatus, DistributorCapabilityIntelligence } from "@/lib/types";

type DistributorCapabilityIntelligenceCardProps = {
  intelligence: DistributorCapabilityIntelligence;
};

function toneForStatus(status: CapabilityInferenceStatus) {
  if (status === "supported") return "positive" as const;
  if (status === "partially supported") return "operator" as const;
  if (status === "weakly supported") return "warning" as const;
  return "neutral" as const;
}

export function DistributorCapabilityIntelligenceCard({ intelligence }: DistributorCapabilityIntelligenceCardProps) {
  const capabilityRows = [
    ["Import capability", intelligence.capabilityInference.importCapability],
    ["Authorization support", intelligence.capabilityInference.authorizationSupport],
    ["Local representation", intelligence.capabilityInference.localRepresentation],
    ["Registry familiarity", intelligence.capabilityInference.registryFamiliarity],
    ["Hospital access", intelligence.capabilityInference.hospitalAccess],
    ["Training / education", intelligence.capabilityInference.trainingEducationCapability],
    ["Equipment support", intelligence.capabilityInference.equipmentSupportReadiness],
    ["Commercial execution", intelligence.capabilityInference.commercialExecutionMaturity]
  ] as const;

  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Distributor Capability Intelligence</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">Deeper enrichment and capability inference</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">{intelligence.summary}</p>
        </div>
        <Badge tone={intelligence.sparse ? "warning" : "operator"}>{intelligence.sparse ? "evidence still sparse" : "multi-source enrichment"}</Badge>
      </div>

      <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-[#f6f6f1] p-5">
        <p className="text-sm font-semibold text-ink">Top implications</p>
        <div className="mt-4 space-y-3">
          {intelligence.topImplications.map((item) => (
            <p key={item} className="text-sm leading-7 text-steel">{item}</p>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {capabilityRows.map(([label, value]) => (
          <div key={label} className="rounded-[22px] border border-black/[0.05] bg-panel/75 p-4">
            <p className="text-sm text-steel">{label}</p>
            <div className="mt-3">
              <Badge tone={toneForStatus(value)}>{value}</Badge>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Organizational maturity signals</p>
          <div className="mt-4 space-y-3">
            {(intelligence.organizationalMaturitySignals.length ? intelligence.organizationalMaturitySignals : ["No strong maturity signal is evidenced yet beyond a basic distributor profile."]).map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-white p-5">
          <p className="text-sm font-semibold text-ink">Brand / partner history</p>
          <div className="mt-4 space-y-3">
            {(intelligence.brandPartnerSignals.length ? intelligence.brandPartnerSignals : ["Brand-page and authorization signals remain limited."]).map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-sm font-semibold text-ink">Company page and LinkedIn signals</p>
          <div className="mt-4 space-y-3">
            {[...intelligence.companyPageSignals, ...intelligence.linkedinSignals].length
              ? [...intelligence.companyPageSignals, ...intelligence.linkedinSignals].map((item) => (
                  <p key={item} className="text-sm leading-7 text-steel">{item}</p>
                ))
              : <p className="text-sm leading-7 text-steel">Company-page and LinkedIn enrichment remain sparse.</p>}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-5">
          <p className="text-sm font-semibold text-ink">Commercial signal summary</p>
          <div className="mt-4 space-y-3">
            {(intelligence.commercialSignals.length ? intelligence.commercialSignals : ["Commercial-side event, support, footprint, and tender signals remain limited."]).map((item) => (
              <p key={item} className="text-sm leading-7 text-steel">{item}</p>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

