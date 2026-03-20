import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CountryAccessReadinessRollup } from "@/lib/types";

type OperatorOctAccessRollupProps = {
  rollup: CountryAccessReadinessRollup;
};

export function OperatorOctAccessRollup({ rollup }: OperatorOctAccessRollupProps) {
  return (
    <Card className="bg-white/96">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">OCT Access Intelligence</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Access-readiness signals across current countries</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
            This rollup summarizes where target-country access looks more feasible, where OCT access barriers remain the main blocker, and where distributor capability gaps still drive uncertainty.
          </p>
        </div>
        <Badge tone="operator">Structured intelligence</Badge>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        <div className="rounded-[28px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm font-semibold text-ink">Stronger access readiness</p>
          <div className="mt-4 space-y-3">
            {rollup.strongerReadinessCountries.length ? rollup.strongerReadinessCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-[20px] border border-black/[0.05] bg-white px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-steel">{item.interpretation}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country currently shows stronger access-feasible signals without further qualification.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm font-semibold text-ink">Access barriers as main blocker</p>
          <div className="mt-4 space-y-3">
            {rollup.accessBarrierBlockedCountries.length ? rollup.accessBarrierBlockedCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-[20px] border border-black/[0.05] bg-white px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-steel">{item.bottleneck}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country is currently dominated by a single visible access barrier.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm font-semibold text-ink">Official-source depth still weak</p>
          <div className="mt-4 space-y-3">
            {rollup.weakOfficialSourceDepthCountries.length ? rollup.weakOfficialSourceDepthCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-[20px] border border-black/[0.05] bg-white px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-steel">{item.gap}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country currently shows a major official-source depth gap beyond normal uncertainty.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm font-semibold text-ink">Distributor capability gap</p>
          <div className="mt-4 space-y-3">
            {rollup.distributorCapabilityGapCountries.length ? rollup.distributorCapabilityGapCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-[20px] border border-black/[0.05] bg-white px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-steel">{item.capabilityGap}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country currently shows an outsized partner-capability gap beyond normal access qualification work.</p>}
          </div>
        </div>

        <div className="rounded-[28px] border border-black/[0.05] bg-panel/75 p-5">
          <p className="text-sm font-semibold text-ink">Access structure still unclear</p>
          <div className="mt-4 space-y-3">
            {rollup.unclearAccessStructureCountries.length ? rollup.unclearAccessStructureCountries.map((item) => (
              <Link key={item.slug} href={`/countries/${item.slug}`} className="block rounded-[20px] border border-black/[0.05] bg-white px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-steel">{item.blocker}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No country currently has a materially unclear access structure beyond normal qualification work.</p>}
          </div>
        </div>
      </div>
    </Card>
  );
}
