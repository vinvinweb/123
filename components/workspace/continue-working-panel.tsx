"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { PersistenceStatusSummary, RecentReportItem, RecentlyUpdatedIntelligenceItem } from "@/lib/types";

type StoredRecentItem = {
  href: string;
  title: string;
  subtitle?: string;
  updatedAt?: string;
};

type ContinueWorkingPanelProps = {
  recentReports: RecentReportItem[];
  recentlyUpdated: RecentlyUpdatedIntelligenceItem[];
  persistenceStatus: PersistenceStatusSummary;
};

export function ContinueWorkingPanel({ recentReports, recentlyUpdated, persistenceStatus }: ContinueWorkingPanelProps) {
  const [recentViews, setRecentViews] = useState<StoredRecentItem[]>([]);
  const [recentCompares, setRecentCompares] = useState<StoredRecentItem[]>([]);

  useEffect(() => {
    function parseStoredItems(key: string) {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];

      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    setRecentViews(parseStoredItems("recentViews"));
    setRecentCompares(parseStoredItems("recentCompares"));
  }, []);

  return (
    <section className="grid gap-6 xl:grid-cols-2">
      <Card className="bg-white/96">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Continue working</p>
          <Badge tone="neutral">browser-local</Badge>
        </div>
        <div className="mt-5 space-y-3">
          {recentViews.length ? recentViews.map((item) => (
            <a key={item.href} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-2 text-sm text-steel">{item.subtitle ?? "Recent working context"}</p>
            </a>
          )) : <p className="text-sm leading-7 text-steel">Recent country and distributor views will appear here after you open them.</p>}
        </div>
      </Card>

      <Card className="bg-white/96">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Recent compare sets</p>
          <Badge tone="neutral">browser-local</Badge>
        </div>
        <div className="mt-5 space-y-3">
          {recentCompares.length ? recentCompares.map((item) => (
            <a key={item.href} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-2 text-sm text-steel">{item.subtitle ?? "Recent compare context"}</p>
            </a>
          )) : <p className="text-sm leading-7 text-steel">Recent country or distributor compare sets will appear here after you use compare mode.</p>}
        </div>
      </Card>

      <Card className="bg-white/96">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Recent reports</p>
          <Badge tone={persistenceStatus.databaseAvailable ? "positive" : "warning"}>
            {persistenceStatus.databaseAvailable ? "database-backed" : "fallback mode"}
          </Badge>
        </div>
        <div className="mt-5 space-y-3">
          {recentReports.length ? recentReports.map((item) => (
            <a key={item.id} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-2 text-sm text-steel">{new Date(item.generatedAt).toLocaleString("zh-CN")}</p>
            </a>
          )) : <p className="text-sm leading-7 text-steel">Recent reports will appear here after preview or export activity is persisted.</p>}
        </div>
      </Card>

      <Card className="bg-white/96">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Recently updated intelligence</p>
          <Badge tone={persistenceStatus.databaseAvailable ? "positive" : "warning"}>
            {persistenceStatus.databaseAvailable ? "saved evidence" : "partial fallback"}
          </Badge>
        </div>
        <div className="mt-5 space-y-3">
          {recentlyUpdated.length ? recentlyUpdated.map((item) => (
            <a key={`${item.href}-${item.updatedAt}`} href={item.href} className="block rounded-[22px] border border-black/[0.05] bg-panel/70 px-5 py-4">
              <p className="font-semibold text-ink">{item.label}</p>
              <p className="mt-2 text-sm text-steel">{item.detail}</p>
            </a>
          )) : <p className="text-sm leading-7 text-steel">Recently refreshed intelligence will appear here after new evidence updates are saved.</p>}
        </div>
      </Card>
    </section>
  );
}
