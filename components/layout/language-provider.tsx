"use client";

import { createContext, useContext, type ReactNode } from "react";
import { translate, type Locale } from "@/lib/i18n";

type LanguageContextValue = {
  locale: Locale;
  t: (key: string) => string;
  setLocale: (locale: Locale) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const value: LanguageContextValue = {
    locale,
    t: (key) => translate(locale, key),
    setLocale: (nextLocale) => {
      document.cookie = `locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
      window.location.reload();
    }
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
