"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

type CompareToggleProps = {
  slug: string;
  label?: string;
  basePath?: string;
};

export function CompareToggle({ slug, label = "Add to compare", basePath }: CompareToggleProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = (searchParams.get("compare") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const active = current.includes(slug);

  function toggle() {
    const next = active ? current.filter((item) => item !== slug) : Array.from(new Set([...current, slug])).slice(0, 4);
    const params = new URLSearchParams(searchParams.toString());
    if (next.length) {
      params.set("compare", next.join(","));
    } else {
      params.delete("compare");
    }

    const targetPath = basePath ?? pathname;
    router.push(`${targetPath}?${params.toString()}` as never);
  }

  return (
    <Button type="button" variant={active ? "primary" : "secondary"} size="sm" onClick={toggle}>
      {active ? "Included in compare" : label}
    </Button>
  );
}
