import type { ReactNode } from "react";
import { TopNav } from "@/components/layout/top-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.92),transparent_28%),linear-gradient(180deg,#f8f6f2_0%,#f5f3ef_48%,#f3f1ec_100%)] text-ink">
      <TopNav />
      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">{children}</main>
    </div>
  );
}
