import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  tone?: "neutral" | "positive" | "warning" | "operator" | "execution";
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        tone === "neutral" && "bg-ink/8 text-ink",
        tone === "positive" && "bg-accent/12 text-accent",
        tone === "warning" && "bg-signal/12 text-signal",
        tone === "operator" && "bg-operator/12 text-operator",
        tone === "execution" && "bg-execution/12 text-execution"
      )}
    >
      {children}
    </span>
  );
}

