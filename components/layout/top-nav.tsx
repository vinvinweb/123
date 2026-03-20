"use client";

import Link from "next/link";
import type { Route } from "next";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TopNav() {
  const { t } = useLanguage();
  const navItems: Array<{ href: Route; label: string }> = [
    { href: "/", label: t("nav.dashboard") },
    { href: "/countries", label: t("nav.countries") },
    { href: "/distributors", label: t("nav.distributors") },
    { href: "/search", label: t("nav.search") },
    { href: "/operator", label: t("nav.operator") },
    { href: "/workspace", label: t("nav.workspace") }
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f5f3ef]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-steel">Vivolight Intelligence</p>
          <Link href="/" className="mt-1 block text-lg font-semibold tracking-[-0.02em] text-ink">
            Global CV Channel Intelligence & Market Entry Copilot
          </Link>
        </div>
        <nav className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "interactive-press rounded-full border border-transparent px-4 py-2.5 text-sm font-medium text-steel transition hover:border-black/6 hover:bg-white hover:text-ink"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <Badge tone="operator">{t("nav.demo")}</Badge>
        </div>
      </div>
    </header>
  );
}
