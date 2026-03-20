"use client";

import { useMemo, useState, useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { readApiErrorMessage } from "@/lib/product-state";
import type { SavedViewPageType } from "@/lib/types";

type SaveCurrentViewButtonProps = {
  pageType: SavedViewPageType;
  defaultTitle: string;
  persistenceAvailable?: boolean;
};

export function SaveCurrentViewButton({ pageType, defaultTitle, persistenceAvailable = true }: SaveCurrentViewButtonProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const href = useMemo(() => {
    const query = searchParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  function save() {
    startTransition(async () => {
      setMessage("");
      const context = Object.fromEntries(searchParams.entries());
      const response = await fetch("/api/saved-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          note,
          pageType,
          href,
          context
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setMessage(
          response.status === 503
            ? "Saved views are unavailable while database persistence is offline."
            : readApiErrorMessage(payload, "This view could not be saved right now.")
        );
        return;
      }

      setMessage("Saved view added to the workspace.");
      setOpen(false);
    });
  }

  return (
    <div className="space-y-3">
      <Button type="button" variant="secondary" onClick={() => setOpen((value) => !value)} disabled={!persistenceAvailable}>
        Save current view
      </Button>
      {!persistenceAvailable ? (
        <p className="text-xs leading-6 text-steel">Saved views require database-backed persistence and are temporarily unavailable.</p>
      ) : null}
      {open ? (
        <div className="w-[320px] rounded-[24px] border border-black/[0.06] bg-white p-4 shadow-[0_12px_28px_rgba(16,34,53,0.08)]">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-[16px] border border-black/[0.08] px-4 py-3 text-sm text-ink outline-none"
            placeholder="Saved view title"
          />
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="mt-3 min-h-[82px] w-full rounded-[16px] border border-black/[0.08] px-4 py-3 text-sm text-ink outline-none"
            placeholder="Optional note"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <Button type="button" size="sm" onClick={save} disabled={isPending}>
              {isPending ? "Saving current view..." : "Save current view"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
      {message ? <p className="text-xs leading-6 text-steel">{message}</p> : null}
    </div>
  );
}
