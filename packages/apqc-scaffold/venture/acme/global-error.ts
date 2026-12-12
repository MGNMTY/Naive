// global-error.ts: the required root error boundary (conventions, decision 12). It handles a failure no nearer error.ts handled.
import { Schedule } from "effect"
import type { ErrorBoundary } from "@naive/engine/effect/conventions.ts"

export default {
  on: { StoreError: "retry" },
  otherwise: "stop",
  schedule: Schedule.recurs(2),
} satisfies ErrorBoundary
