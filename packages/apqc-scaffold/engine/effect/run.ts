// Running a process (decisions 4 and 12): each run is one span; a typed failure goes to the nearest error.ts above the process
// (or the root global-error.ts), which retries with its Schedule, falls back, or stops. Every failure that is not recovered is
// appended to the failures record of the failing process's L2, through proxy.ts, as platform:error-boundary, and traced.
import { Cause, Effect, Exit } from "effect"
import type { ErrorBoundary, ProcessErrorTag } from "./conventions.ts"
import { Proxy, RecordStore } from "./services.ts"
import { refusalIn, traceNextAction, traceRefusal } from "./refusal.ts"

export type Outcome<A> = { readonly outcome: "done"; readonly value: A } | { readonly outcome: "fell-back"; readonly error: ProcessErrorTag } | { readonly outcome: "stopped"; readonly error: ProcessErrorTag }
const tagOf = (e: unknown): ProcessErrorTag => {
  const t = typeof e === "object" && e !== null && "_tag" in e ? String((e as { _tag: unknown })._tag) : "Defect"
  return t === "ProxyRejected" || t === "StoreError" || t === "VaultError" || t === "SchemaError" || t === "NotReady" ? t : "Defect"
}
const messageOf = (e: unknown, tag: string): string => {
  const m = typeof e === "object" && e !== null ? ((e as { message?: unknown; detail?: unknown }).message || (e as { detail?: unknown }).detail) : undefined
  return typeof m === "string" && m.length > 0 ? m : tag
}
export interface RunSpec { readonly process: string; readonly l2Folder: string; readonly boundary: ErrorBoundary; readonly at: () => string }

export const runProcess = <A, E, R>(spec: RunSpec, program: Effect.Effect<A, E, R>): Effect.Effect<Outcome<A>, never, R | Proxy | RecordStore> =>
  Effect.gen(function* () {
    const decide = (e: unknown) => spec.boundary.on[tagOf(e)] ?? spec.boundary.otherwise
    let attempts = 0
    const once = Effect.suspend(() => { attempts++; return program })
    const exit = yield* Effect.exit(Effect.retry(once, { schedule: spec.boundary.schedule, while: (e: E) => decide(e) === "retry" }))   // a retried refusal is traced once, when the run gives up
    if (Exit.isSuccess(exit)) return { outcome: "done", value: exit.value } as const
    const err = Cause.squash(exit.cause)
    const error = tagOf(err), action = decide(err)
    const refusal = refusalIn(err)                          // decision 21: a refusal is explained and traced, never silent
    if (refusal) yield* traceRefusal(refusal)
    yield* traceNextAction(refusal, action)
    const span = yield* Effect.option(Effect.currentSpan)
    const traceId = span._tag === "Some" ? span.value.traceId : "untraced"
    const store = yield* RecordStore, proxy = yield* Proxy
    const path = spec.l2Folder + "/failures.json"
    const cur = (yield* Effect.orElseSucceed(store.read(path), () => undefined)) as { properties?: Record<string, { state: string; value?: unknown }> } | undefined
    const prev = cur?.properties?.["failures[]"]
    const old = prev?.state === "written" && Array.isArray(prev.value) ? prev.value : []
    const entry = { process: spec.process, error, message: refusal ? refusal.rule + ": " + refusal.explanation : messageOf(err, error), action: action === "retry" ? "stop" : action, attempts, trace_id: traceId, at: spec.at() }
    yield* Effect.ignore(proxy.write({ process: "platform:error-boundary", path, kind: "failures", part: "failures[]", value: [...old, entry], at: spec.at() }))
    return action === "fallback" ? ({ outcome: "fell-back", error } as const) : ({ outcome: "stopped", error } as const)
  }).pipe(Effect.withSpan("process " + spec.process, { attributes: { "naive.process": spec.process, "naive.l2_folder": spec.l2Folder } }))
