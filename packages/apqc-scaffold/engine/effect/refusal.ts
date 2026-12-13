// No gate fails silently (conventions, decision 21, Dec 12, 2026). Every refusal from a run-time gate (proxy.ts writes,
// start inputs, sealing) reaches the agent running the process as a typed Effect error that carries a Refusal: what was
// refused, the checker rule the gate enforces, the missing input and who owns it, and the next actions allowed.
// runProcess records the refusal and the action taken as span events under the process run span (instrumentation.ts).
// Compiler errors are the one gate outside this: tsc explains itself before anything runs.
import { Effect, Schema } from "effect"
import type { RejectReason } from "./services.ts"

export const NextAction = Schema.Literals(["draft", "wait", "escalate", "fix-and-retry", "stop"])
export type NextAction = typeof NextAction.Type
export const Gate = Schema.Literals(["proxy", "start-input", "seal"])
export const Refusal = Schema.Struct({
  gate: Gate,
  refused: Schema.NonEmptyString,                        // what was refused: "write ... part ...", "run of 1.1.1", "seal of 1.1.1-v1"
  rule: Schema.String.check(Schema.isPattern(/^C\d+$/)), // the checker rule this gate enforces at run time
  process: Schema.NonEmptyString,                        // the process whose action was refused
  explanation: Schema.NonEmptyString,
  missing: Schema.NullOr(Schema.Struct({ input: Schema.NonEmptyString, ownedBy: Schema.Array(Schema.String) })),
  next: Schema.NonEmptyArray(NextAction),                // what the agent may do now
})
export type Refusal = typeof Refusal.Type

// Every refusal a gate can raise, with its rule and the next actions it allows. The checker (C38) proves each one builds.
export type RefusalCode = RejectReason | "not-ready" | "seal-input-unsealed"
export interface RefusalSpec { readonly gate: Refusal["gate"]; readonly rule: string; readonly next: readonly NextAction[]; readonly means: string }
export const REFUSALS: Readonly<Record<RefusalCode, RefusalSpec>> = {
  "ignored-folder": { gate: "proxy", rule: "C29", next: ["fix-and-retry"], means: "a _folder is never read or written by Naive; write to a built folder" },
  "not-built": { gate: "proxy", rule: "C33", next: ["escalate", "wait"], means: "the L1 or L2 folder has no README.md yet; its owner builds it first" },
  "not-owner": { gate: "proxy", rule: "C25", next: ["fix-and-retry", "escalate"], means: "the kind is owned by another L2; write it under its owner's folder or ask that owner" },
  "not-part-writer": { gate: "proxy", rule: "C24", next: ["escalate"], means: "another process is the one writer of this part" },
  "raw-sensitive": { gate: "proxy", rule: "C31", next: ["fix-and-retry"], means: "store the value in the vault and write its vault:// reference" },
  "invalid-value": { gate: "proxy", rule: "C4", next: ["fix-and-retry", "escalate"], means: "the value does not decode with the kind's Schema" },
  "unknown-kind": { gate: "proxy", rule: "C4", next: ["escalate"], means: "no stored schema has this kind" },
  "not-ready": { gate: "start-input", rule: "C37", next: ["wait", "escalate"], means: "a start input does not exist yet; the process cannot run, not even a draft" },
  "seal-input-unsealed": { gate: "seal", rule: "C37", next: ["draft", "wait", "escalate"], means: "a seal input is not sealed yet; keep the baseline a draft" },
}
export const REFUSAL_CODES = Object.keys(REFUSALS) as readonly RefusalCode[]

// Builds a refusal and decodes it, so a refusal missing a field cannot be raised: it dies as a defect with the SchemaError.
export const refusalOf = (code: RefusalCode, at: { readonly refused: string; readonly process: string; readonly explanation: string; readonly missing?: { readonly input: string; readonly ownedBy: readonly string[] } }): Refusal =>
  Schema.decodeUnknownSync(Refusal)({ gate: REFUSALS[code].gate, rule: REFUSALS[code].rule, next: REFUSALS[code].next, refused: at.refused, process: at.process, explanation: at.explanation, missing: at.missing ?? null })

const now = () => BigInt(Date.now()) * 1_000_000n
// Span events under the current span (the process run span when called inside runProcess).
export const traceRefusal = (r: Refusal): Effect.Effect<void> =>
  Effect.flatMap(Effect.option(Effect.currentSpan), (s) => Effect.sync(() => {
    if (s._tag === "Some") s.value.event("naive.refusal", now(), { "naive.gate": r.gate, "naive.rule": r.rule, "naive.refused": r.refused, "naive.process": r.process, "naive.explanation": r.explanation, "naive.missing.input": r.missing?.input ?? "", "naive.missing.owned_by": (r.missing?.ownedBy ?? []).join(","), "naive.next.allowed": r.next.join(",") })
  }))
// The agent's next action after a refusal, in the same trace. An agent that handles a refusal itself calls this too.
export const traceNextAction = (r: Refusal | null, action: string): Effect.Effect<void> =>
  Effect.flatMap(Effect.option(Effect.currentSpan), (s) => Effect.sync(() => {
    if (s._tag === "Some") s.value.event("naive.next-action", now(), { "naive.action": action, "naive.rule": r?.rule ?? "", "naive.next.allowed": r ? r.next.join(",") : "" })
  }))
export const refusalIn = (e: unknown): Refusal | null =>
  typeof e === "object" && e !== null && "refusal" in e && Schema.is(Refusal)((e as { refusal: unknown }).refusal) ? (e as { refusal: Refusal }).refusal : null
