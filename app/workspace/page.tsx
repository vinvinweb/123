import Link from "next/link";
import { buildDistributorCapabilityIntelligence } from "@/lib/distributor-enrichment";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ContinueWorkingPanel } from "@/components/workspace/continue-working-panel";
import { PersistenceStatusCard } from "@/components/workspace/persistence-status-card";
import { getPersistenceStatusSummary, listAllDistributors, listCountries, listRecentReports, listRecentlyUpdatedIntelligence, listSavedViews } from "@/lib/data";

export default async function WorkspacePage() {
  const [countries, distributors, savedViews, recentReports, recentlyUpdated, persistenceStatus] = await Promise.all([
    listCountries(),
    listAllDistributors(),
    listSavedViews(),
    listRecentReports(),
    listRecentlyUpdatedIntelligence(),
    getPersistenceStatusSummary()
  ]);

  const shortlistedCountries = countries.filter((item) => item.decisionState?.state === "shortlist");
  const shortlistedDistributors = distributors.filter((item) => item.decisionState?.state === "shortlist");
  const watchItems = [
    ...countries.filter((item) => item.decisionState?.state === "watch").map((item) => ({ href: `/countries/${item.slug}`, label: item.name, note: item.decisionState?.note })),
    ...distributors.filter((item) => item.decisionState?.state === "watch").map((item) => ({ href: `/distributors/${item.slug}`, label: item.name, note: item.decisionState?.note }))
  ];
  const excludedItems = [
    ...countries.filter((item) => item.decisionState?.state === "exclude").map((item) => ({ href: `/countries/${item.slug}`, label: item.name, note: item.decisionState?.note })),
    ...distributors.filter((item) => item.decisionState?.state === "exclude").map((item) => ({ href: `/distributors/${item.slug}`, label: item.name, note: item.decisionState?.note }))
  ];

  return (
    <div className="space-y-10">
      <Card className="bg-white/94">
        <PageHeader
          eyebrow="Decision workspace"
          title="Continue-working decision workspace"
          description="Workspace is where active decision context lives: shortlists, watch items, exclusions, saved views, recent comparisons, and recent reports that help you continue exactly where you left off."
          badgeLabel="Decision support"
          badgeTone="operator"
        />
      </Card>

      <PersistenceStatusCard status={persistenceStatus} />

      <Card className="bg-white/96">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Workspace role</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Continue working on active decisions</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-steel">
              Operator is for strategic rollup. Workspace is for the active working set: what you shortlisted, what still needs watching, what you excluded, and which saved contexts you want to reopen quickly.
            </p>
          </div>
          <Badge tone="operator">Personal working view</Badge>
        </div>
      </Card>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Shortlisted countries</p>
          <div className="mt-5 space-y-3">
            {shortlistedCountries.length ? shortlistedCountries.map((country) => (
              <Link key={country.slug} href={`/countries/${country.slug}`} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
                <p className="font-semibold text-ink">{country.name}</p>
                <p className="mt-2 text-sm text-steel">{country.decisionState?.note ?? country.executiveSummary}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No shortlisted countries yet. Add countries here when they merit continued market-entry attention.</p>}
          </div>
        </Card>

        <Card className="bg-white/96">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Shortlisted distributors</p>
          <div className="mt-5 space-y-3">
            {shortlistedDistributors.length ? shortlistedDistributors.map((distributor) => (
              <Link key={distributor.slug} href={`/distributors/${distributor.slug}`} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
                <p className="font-semibold text-ink">{distributor.name}</p>
                <p className="mt-2 text-sm text-steel">{distributor.decisionState?.note ?? distributor.score.suggestedAction}</p>
                <p className="mt-2 text-sm text-steel">{buildDistributorCapabilityIntelligence(distributor).topImplications[0]}</p>
              </Link>
            )) : <p className="text-sm leading-7 text-steel">No shortlisted distributors yet. Add distributor candidates here when they merit deeper decision review.</p>}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-white/96">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Watchlist</p>
            <Badge tone="warning">{watchItems.length}</Badge>
          </div>
          <div className="mt-5 space-y-3">
            {watchItems.length ? watchItems.map((item) => (
              <a key={item.href} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="mt-2 text-sm text-steel">{item.note ?? "No rationale captured yet."}</p>
              </a>
            )) : <p className="text-sm leading-7 text-steel">No watchlist items yet. Use watch to hold candidates that need more evidence before a shortlist decision.</p>}
          </div>
        </Card>

        <Card className="bg-white/96">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Excluded items</p>
            <Badge tone="neutral">{excludedItems.length}</Badge>
          </div>
          <div className="mt-5 space-y-3">
            {excludedItems.length ? excludedItems.map((item) => (
              <a key={item.href} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="mt-2 text-sm text-steel">{item.note ?? "No rationale captured yet."}</p>
              </a>
            )) : <p className="text-sm leading-7 text-steel">No excluded items yet. Exclusions help keep weak-fit options visible without cluttering the active working set.</p>}
          </div>
        </Card>
      </section>

      <Card className="bg-white/96">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Saved views</p>
          <Badge tone={persistenceStatus.databaseAvailable ? "positive" : "warning"}>
            {persistenceStatus.databaseAvailable ? "database-backed" : "database unavailable"}
          </Badge>
        </div>
        <div className="mt-5 space-y-3">
          {savedViews.length ? savedViews.map((view) => (
            <a key={view.id} href={`${view.href}${view.href.includes("?") ? "&" : "?"}savedView=${view.id}&savedViewTitle=${encodeURIComponent(view.title)}`} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{view.title}</p>
                  <p className="mt-2 text-sm text-steel">{view.note ?? "No note added for this saved view."}</p>
                </div>
                <Badge tone="operator">{view.pageType}</Badge>
              </div>
            </a>
          )) : <p className="text-sm leading-7 text-steel">{persistenceStatus.databaseAvailable ? "No saved views yet. Save a filtered, compare, or operator context to reopen it later." : "Saved views are unavailable while database persistence is offline. Existing browser-local recents remain available below."}</p>}
        </div>
      </Card>

      <ContinueWorkingPanel recentReports={recentReports} recentlyUpdated={recentlyUpdated} persistenceStatus={persistenceStatus} />
    </div>
  );
}
