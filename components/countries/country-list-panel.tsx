import Link from "next/link";
import { CompareToggle } from "@/components/decision/compare-toggle";
import { DecisionStateControls } from "@/components/decision/decision-state-controls";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buildEvidenceRollups } from "@/lib/evidence-insights";
import type { CountryAnalysis } from "@/lib/types";

export function CountryListPanel({ countries }: { countries: CountryAnalysis[] }) {
  const stats = new Map(buildEvidenceRollups(countries, []).countryStats.map((item) => [item.slug, item]));

  return (
    <Card className="bg-white/94">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Country records</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Filtered country working set</h2>
        </div>
        <Badge tone="neutral">{countries.length} items</Badge>
      </div>
      <div className="mt-6 space-y-4">
        {countries.map((country) => {
          const stat = stats.get(country.slug);
          return (
            <div key={country.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link href={`/countries/${country.slug}`} className="text-lg font-semibold text-ink underline-offset-4 hover:underline">{country.name}</Link>
                  <p className="text-sm text-steel">{country.recommendedEntryMode}</p>
                </div>
                <div className="flex gap-2">
                  <Badge tone={country.replacementWindowFlag ? "warning" : "neutral"}>{country.replacementWindowFlag ? "replacement window" : "standard"}</Badge>
                  {stat ? <Badge tone="operator">{stat.freshness}</Badge> : null}
                </div>
              </div>
              <p className="mt-3 text-sm leading-7 text-steel">{country.executiveSummary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <CompareToggle slug={country.slug} label="Add to compare" />
              </div>
              <div className="mt-4">
                <DecisionStateControls entityType="country" entitySlug={country.slug} initialState={country.decisionState} />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
