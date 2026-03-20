import type { PersistenceStatusSummary, ProductStateDescriptor } from "@/lib/types";

export function describePersistenceStatus(status: PersistenceStatusSummary): ProductStateDescriptor[] {
  return [
    {
      label: "Decision states",
      value: status.decisionStateStore,
      tone: status.decisionStateStore === "database" ? "stable" : "degraded",
      note:
        status.decisionStateStore === "database"
          ? "Shortlist, watch, and exclude states are being written durably."
          : "Decision-state actions remain usable in the current session, but durable write-back is unavailable."
    },
    {
      label: "Saved views",
      value: status.savedViewStore,
      tone: status.savedViewStore === "database" ? "stable" : "degraded",
      note:
        status.savedViewStore === "database"
          ? "Saved working contexts can be reopened later from the workspace."
          : "Saved views require database persistence and cannot be created until the database connection returns."
    },
    {
      label: "Reports",
      value: status.reportStore,
      tone: status.reportStore === "database" ? "stable" : "degraded",
      note:
        status.reportStore === "database"
          ? "Report previews and exports can be recorded as durable report history."
          : "Report preview and export remain available, but report history is currently running in fallback mode."
    },
    {
      label: "Refresh deltas",
      value: status.refreshDeltaStore,
      tone: status.refreshDeltaStore === "database-backed saved evidence" ? "stable" : "degraded",
      note:
        status.refreshDeltaStore === "database-backed saved evidence"
          ? "Evidence refresh changes are linked to saved evidence records."
          : "Refresh summaries are still visible, but not all change history is durably recorded."
    },
    {
      label: "Recent activity",
      value: status.recentActivityStore,
      tone: "local",
      note: "Continue-working history and compare recents stay in this browser by design."
    }
  ];
}

export function readApiErrorMessage(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    payload.error &&
    typeof payload.error === "object" &&
    "message" in payload.error &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message;
  }

  return fallback;
}
