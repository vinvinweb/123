import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { LanguageProvider } from "@/components/layout/language-provider";
import { getCurrentLocale } from "@/lib/locale";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Global CV Channel Intelligence & Market Entry Copilot",
  description: "Vivolight market-entry intelligence, distributor scoring, and GPT strategic search."
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getCurrentLocale();

  return (
    <html lang={locale === "zh" ? "zh-CN" : "en"}>
      <body>
        <LanguageProvider locale={locale}>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
