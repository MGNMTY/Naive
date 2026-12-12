import { record, prop, str, int, datetime, enumOf, list, obj } from "../../../../model.ts"

// Record 1.1/failures (conventions, decision 12, Dec 12, 2026): every failure of a process is written as a failure entry
// owned by the failing process's L2. One venture-wide file per L2 folder, failures.json; entries are appended, never edited.
// Written only by the error boundary (platform code), which runs the nearest error.ts (or global-error.ts) and traces the failure.
export const schema = record({
  id: "1.1/failures",
  name: "Process failures of L2 1.1",
  owner: "1.1",
  ownerStatus: "decided",
  route: "strategy/business-concept/failures",
  keyedBy: null,
  properties: {
    "failures[]": prop({ type: list(obj({ process: str(), error: str(), message: str(), action: enumOf(["retry", "fallback", "stop"]), attempts: int(), trace_id: str(), at: datetime() })), writer: "platform:error-boundary", none: false, note: "one entry per failed process run, after its error boundary decided" }),
  },
})
