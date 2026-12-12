// error.ts of L2 1.1: handles the typed failures of every process below it (conventions, decision 12).
// A store or vault outage is retried with a Schedule; a refused write, an invalid record or a missing start input stops the run.
// Every failure that is not recovered is appended to failures.json (owned by 1.1) and traced.
import { Schedule } from "effect"
import type { ErrorBoundary } from "@naive/engine/effect/conventions.ts"

export default {
  on: { StoreError: "retry", VaultError: "retry", ProxyRejected: "stop", SchemaError: "stop", NotReady: "stop" },
  otherwise: "stop",
  schedule: Schedule.exponential("200 millis").pipe(Schedule.upTo({ times: 3 })),
} satisfies ErrorBoundary
