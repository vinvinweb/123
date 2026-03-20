import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  badgeLabel?: string;
  badgeTone?: "neutral" | "positive" | "warning" | "operator" | "execution";
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  badgeLabel,
  badgeTone = "neutral",
  actions,
  className
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div className="max-w-4xl">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-steel">{eyebrow}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink md:text-5xl lg:text-[3.6rem]">{title}</h1>
          {badgeLabel ? <Badge tone={badgeTone}>{badgeLabel}</Badge> : null}
        </div>
        <p className="mt-5 max-w-3xl text-[15px] leading-8 text-steel md:text-base">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}
