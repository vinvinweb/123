import { clsx } from "clsx";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return clsx(inputs);
}

export function formatPct(value: number): string {
  return `${value}%`;
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
