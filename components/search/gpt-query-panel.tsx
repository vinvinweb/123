"use client";

import { useLanguage } from "@/components/layout/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { GptQuery } from "@/lib/types";

export function GptQueryPanel({ query }: { query: GptQuery }) {
  const { t } = useLanguage();

  return (
    <Card className="overflow-hidden bg-[#0f1826] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.09),transparent_36%)]" />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/58">GPT strategic search</p>
          <h3 className="mt-3 max-w-4xl text-3xl font-semibold tracking-[-0.03em]">{query.prompt}</h3>
        </div>
        <Badge tone="operator">{query.mode}</Badge>
      </div>
      <div className="relative mt-8 grid gap-5 lg:grid-cols-3">
        <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/58">{t("reports.sectionSummary")}</p>
          <p className="mt-3 text-sm leading-7 text-white/82">{query.answer.executiveSummary}</p>
        </div>
        <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/58">Evidence-based answer</p>
          <p className="mt-3 text-sm leading-7 text-white/82">{query.answer.evidenceBasedAnswer}</p>
        </div>
        <div className="rounded-[28px] border border-white/8 bg-white/[0.05] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/58">Recommended action</p>
          <p className="mt-3 text-sm leading-7 text-white/82">{query.answer.recommendedAction}</p>
        </div>
      </div>
      <div className="relative mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-[28px] border border-white/8 bg-white/[0.04] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/58">Caution notes</p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-white/80">
            {query.answer.cautionNotes.map((point) => (
              <li key={point}>• {point}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="rounded-[28px] border border-white/8 bg-white/[0.04] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/58">Confidence</p>
            <p className="mt-3 text-5xl font-semibold tracking-[-0.05em] text-white">{query.confidence}</p>
            <p className="mt-3 text-sm leading-7 text-white/72">Structured response formatted for executive review rather than free-form chat output.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
