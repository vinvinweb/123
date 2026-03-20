import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CanonicalCompany } from "@/lib/types";

export function CanonicalCompanyCard({ canonicalCompany }: { canonicalCompany: CanonicalCompany }) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Canonical company identity</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{canonicalCompany.canonicalCompanyName}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            This canonical identity aggregates aliases, source references, and authorization-related links cautiously. It is designed to reduce obvious duplicate inflation without silently collapsing uncertain entities.
          </p>
        </div>
        <Badge tone={canonicalCompany.canonicalMatchConfidence === "strong canonical match" ? "positive" : canonicalCompany.canonicalMatchConfidence === "likely match" ? "operator" : "warning"}>
          {canonicalCompany.canonicalMatchConfidence}
        </Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Aliases</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {canonicalCompany.aliases.length ? canonicalCompany.aliases.map((item) => <Badge key={item} tone="neutral">{item}</Badge>) : <p className="text-sm text-steel">No alternate name captured.</p>}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Source identities</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {canonicalCompany.matchedSourceNames.map((item) => <Badge key={item} tone="operator">{item}</Badge>)}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Websites</p>
          <div className="mt-4 space-y-2">
            {canonicalCompany.websites.length ? canonicalCompany.websites.map((item) => <p key={item} className="text-sm text-ink">{item}</p>) : <p className="text-sm text-steel">No company website pattern captured yet.</p>}
          </div>
        </div>
        <div className="rounded-[24px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">LinkedIn / registry links</p>
          <div className="mt-4 space-y-2">
            {[...canonicalCompany.linkedinUrls, ...canonicalCompany.registryAuthorizationLinks].slice(0, 4).map((item) => (
              <p key={item} className="text-sm break-all text-ink">{item}</p>
            ))}
            {!canonicalCompany.linkedinUrls.length && !canonicalCompany.registryAuthorizationLinks.length ? <p className="text-sm text-steel">No LinkedIn or registry link captured yet.</p> : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
