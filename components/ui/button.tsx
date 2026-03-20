import { cn } from "@/lib/utils";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse";
type ButtonSize = "md" | "sm";

const baseClass =
  "interactive-press inline-flex items-center justify-center rounded-full border text-sm font-semibold tracking-[0.01em] transition duration-150 focus-visible:outline-none";

const variantClass: Record<ButtonVariant, string> = {
  primary: "border-ink bg-ink text-white shadow-[0_8px_24px_rgba(16,34,53,0.12)] hover:bg-night hover:border-night",
  secondary: "border-black/[0.06] bg-white/92 text-ink hover:border-black/[0.12] hover:bg-white",
  ghost: "border-transparent bg-transparent text-ink hover:bg-white/70",
  inverse: "border-white/14 bg-white text-ink shadow-[0_8px_24px_rgba(255,255,255,0.08)] hover:bg-white/94"
};

const sizeClass: Record<ButtonSize, string> = {
  md: "px-5 py-3.5",
  sm: "px-4 py-2.5"
};

type CommonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;
type LinkButtonProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button className={cn(baseClass, variantClass[variant], sizeClass[size], className)} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  children,
  href,
  variant = "primary",
  size = "md",
  className,
  ...props
}: LinkButtonProps) {
  return (
    <a href={href} className={cn(baseClass, variantClass[variant], sizeClass[size], className)} {...props}>
      {children}
    </a>
  );
}
