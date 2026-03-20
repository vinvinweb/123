"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { readApiErrorMessage } from "@/lib/product-state";
import type { DecisionEntityType, DecisionStateRecord, DecisionStateType } from "@/lib/types";

const OPTIONS: Array<{ value: DecisionStateType; label: string }> = [
  { value: "shortlist", label: "Shortlist" },
  { value: "watch", label: "Watch" },
  { value: "exclude", label: "Exclude" }
];

type DecisionStateControlsProps = {
  entityType: DecisionEntityType;
  entitySlug: string;
  initialState?: DecisionStateRecord;
};

export function DecisionStateControls({ entityType, entitySlug, initialState }: DecisionStateControlsProps) {
  const [current, setCurrent] = useState<DecisionStateType | undefined>(initialState?.state);
  const [note, setNote] = useState(initialState?.note ?? "");
  const [message, setMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  function save(state: DecisionStateType) {
    startTransition(async () => {
      setMessage("");
      const response = await fetch("/api/decision-state", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          entityType,
          entitySlug,
          state,
          note
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setMessage(
          response.status === 503
            ? "Shortlist, watch, and exclude states require database-backed persistence."
            : readApiErrorMessage(payload, "This decision update could not be saved right now.")
        );
        return;
      }

      setCurrent(state);
      setMessage("Decision state updated in the workspace.");
    });
  }

  return (
    <div className="rounded-[24px] border border-black/[0.05] bg-panel/70 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-steel">Decision state</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={current === option.value ? "primary" : "secondary"}
            onClick={() => save(option.value)}
            disabled={isPending}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Optional rationale for this decision state"
        className="mt-4 min-h-[88px] w-full rounded-[18px] border border-black/[0.08] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black/[0.18]"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-steel">{current ? `Current decision state: ${current}` : "No decision state selected yet."}</p>
        {message ? <p className="text-xs text-steel">{message}</p> : null}
      </div>
    </div>
  );
}
