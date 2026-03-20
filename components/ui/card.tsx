import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rise-in rounded-[32px] border border-black/[0.05] bg-white/90 p-7 shadow-[0_10px_30px_rgba(16,34,53,0.05),0_1px_2px_rgba(16,34,53,0.04)] backdrop-blur-sm",
        className
      )}
      {...props}
    />
  );
}
