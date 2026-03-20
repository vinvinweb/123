import { Card } from "@/components/ui/card";

type DecisionViewTabsProps = {
  basePath: "/countries" | "/distributors";
  current?: "shortlist" | "watch" | "exclude";
};

const tabs = [
  { value: undefined, label: "All items" },
  { value: "shortlist", label: "Shortlist" },
  { value: "watch", label: "Watchlist" },
  { value: "exclude", label: "Exclude" }
] as const;

export function DecisionViewTabs({ basePath, current }: DecisionViewTabsProps) {
  return (
    <Card className="bg-white/94">
      <div className="flex flex-wrap gap-3">
        {tabs.map((tab) => {
          const active = current === tab.value || (!current && !tab.value);
          const href = tab.value ? `${basePath}?decisionState=${tab.value}` : basePath;
          return (
            <a
              key={tab.label}
              href={href}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? "border-ink bg-ink text-white" : "border-black/[0.08] bg-white text-ink hover:border-black/[0.14]"}`}
            >
              {tab.label}
            </a>
          );
        })}
      </div>
    </Card>
  );
}
