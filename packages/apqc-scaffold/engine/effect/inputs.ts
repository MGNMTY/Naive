// Start inputs (conventions, decision 20): a process requires the StartInputs service. Its Layer reads each "start" input and
// fails with a typed NotReady error while one is missing, so the process cannot run at all, not even a draft.
// Seal inputs never block a run; the checker (C37) refuses to seal a baseline while one of them is unsealed.
import { Context, Data, Effect, Layer } from "effect"
import type { ProcessInputs } from "./conventions.ts"
import { RecordReader } from "./services.ts"
import { refusalOf, type Refusal } from "./refusal.ts"
import type { StoreError } from "./services.ts"
import inputs111 from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment/inputs.ts"

// The input declarations by process (one inputs.ts beside each process's element.ts).
export const PROCESS_INPUTS: Readonly<Record<string, ProcessInputs>> = { "1.1.1": inputs111 }

export class NotReady extends Data.TaggedError("NotReady")<{ readonly process: string; readonly input: string; readonly from: readonly string[]; readonly refusal: Refusal }> {}
// Sealing (decision 20): a baseline seals only when every seal input is itself sealed. The checker enforces it after the fact (C37).
export class SealRefused extends Data.TaggedError("SealRefused")<{ readonly baseline: string; readonly input: string; readonly refusal: Refusal }> {}
export const sealGate = (decl: ProcessInputs, baseline: string, isSealed: (producer: string) => boolean): Effect.Effect<void, SealRefused> =>
  Effect.gen(function* () {
    for (const i of decl.inputs) {
      if (i.need !== "seal" || (i.from.length > 0 && i.from.every(isSealed))) continue
      const owners = i.from.length ? i.from.join(", ") : "an UNDEFINED owner"
      return yield* new SealRefused({ baseline, input: i.record, refusal: refusalOf("seal-input-unsealed", { refused: "seal of " + baseline, process: decl.process, explanation: "seal input " + i.record + " from " + owners + " is not sealed", missing: { input: i.record, ownedBy: i.from } }) })
    }
  })
export class StartInputs extends Context.Service<StartInputs, { readonly ready: readonly string[] }>()("naive/StartInputs") {}

// pathOf maps an input record id to where the record store keeps it for this venture.
export const startInputsLayer = (decl: ProcessInputs, pathOf: (record: string) => string): Layer.Layer<StartInputs, NotReady | StoreError, RecordReader> =>
  Layer.effect(StartInputs, Effect.gen(function* () {
    const reader = yield* RecordReader
    const ready: string[] = []
    for (const i of decl.inputs) {
      if (i.need !== "start") continue
      const found = yield* reader.read(pathOf(i.record))
      if (found === undefined) return yield* new NotReady({ process: decl.process, input: i.record, from: i.from, refusal: refusalOf("not-ready", { refused: "run of " + decl.process, process: decl.process, explanation: "start input " + i.record + " does not exist yet", missing: { input: i.record, ownedBy: i.from } }) })
      ready.push(i.record)
    }
    return { ready }
  }))
