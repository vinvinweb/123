import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CountryAnalysis } from "@/lib/types";
import { buildCountryRegistrySnapshot } from "@/lib/registry-intelligence";
import { buildOctAccessIntelligence } from "@/lib/oct-access-intelligence";
import { summarizePublicWebEvidence } from "@/lib/evidence-insights";

export function CountryComparePanel({ countries }: { countries: CountryAnalysis[] }) {
  if (countries.length < 2) return null;

  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Country compare</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Side-by-side target-country working view</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            Compare target-country market-entry conclusions, OCT access & qualification interpretation, official-source depth, candidate coverage, public web evidence, opportunities, and risks without reducing the decision to a ranking table.
          </p>
        </div>
        <Badge tone="operator">{countries.length} countries</Badge>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {countries.map((country) => {
          const registrySnapshot = buildCountryRegistrySnapshot(country);
          const octAccess = buildOctAccessIntelligence(country, registrySnapshot);
          const publicSummary = summarizePublicWebEvidence(country.evidence.filter((item) => item.sourceType.startsWith("public web /")), "country");

          return (
            <div key={country.slug} className="rounded-[28px] border border-black/[0.05] bg-panel/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{country.name}</p>
                  <p className="text-sm text-steel">{country.recommendedEntryMode}</p>
                </div>
                <Badge tone="neutral">{octAccess.readinessInterpretation}</Badge>
              </div>
              <div className="mt-4 space-y-3 text-sm leading-7 text-steel">
                <p><span className="font-semibold text-ink">Market-entry conclusion:</span> {country.executiveSummary}</p>
                <p><span className="font-semibold text-ink">OCT access interpretation:</span> {octAccess.readinessInterpretation}</p>
                <p><span className="font-semibold text-ink">Official-source readiness:</span> {registrySnapshot.readinessStatus}</p>
                <p><span className="font-semibold text-ink">Official-source depth:</span> {octAccess.officialSourceDepth.summary}</p>
                <p><span className="font-semibold text-ink">Official-source quality:</span> {octAccess.officialSourceQuality.summary}</p>
                <p><span className="font-semibold text-ink">Entry structure:</span> {country.recommendedEntryMode}</p>
                <p><span className="font-semibold text-ink">Public web evidence:</span> {publicSummary.sparse ? "Evidence support remains sparse" : publicSummary.topSignals[0] ?? "Support visible but limited"}</p>
                <p><span className="font-semibold text-ink">Key opportunity:</span> {publicSummary.opportunities[0] ?? "No strong external opportunity signal yet."}</p>
                <p><span className="font-semibold text-ink">Key risk:</span> {publicSummary.risks[0] ?? octAccess.likelyBottleneckType}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
