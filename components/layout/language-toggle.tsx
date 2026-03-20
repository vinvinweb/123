"use client";

import { useLanguage } from "@/components/layout/language-provider";
import { cn } from "@/lib/utils";

export function LanguageToggle() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div className="flex items-center gap-1 rounded-full border border-black/[0.06] bg-white/86 p-1">
      {(["zh", "en"] as const).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLocale(item)}
          className={cn(
            "interactive-press rounded-full px-3 py-1.5 text-xs font-semibold transition",
            locale === item ? "bg-ink text-white" : "text-steel hover:bg-black/[0.04]"
          )}
        >
          {t(`toggle.${item}`)}
        </button>
      ))}
    </div>
  );
}
