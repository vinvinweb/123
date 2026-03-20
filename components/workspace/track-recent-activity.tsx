"use client";

import { useEffect } from "react";

type TrackRecentActivityProps = {
  storageKey: "recentViews" | "recentCompares";
  item: {
    href: string;
    title: string;
    subtitle?: string;
    updatedAt?: string;
  };
};

export function TrackRecentActivity({ storageKey, item }: TrackRecentActivityProps) {
  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? (JSON.parse(raw) as Array<typeof item>) : [];
    const next = [
      { ...item, updatedAt: item.updatedAt ?? new Date().toISOString() },
      ...parsed.filter((entry) => entry.href !== item.href)
    ].slice(0, 8);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  }, [item, storageKey]);

  return null;
}

