// Gate 1 of 3, proved by the compiler (conventions, decision 6). tsc -p . must pass: each @ts-expect-error below marks a write
// that must NOT compile. If the gate ever lets one through, the directive is unused and tsc fails.
import { Effect } from "effect"
import { Writer_1_1, Writer_1_2 } from "../effect/writers.ts"
import { read, write } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment/01-identify-competitors.ts"

const at = "2026-12-12T19:00:00Z"
// A 1.1 process program: it can require only the 1.1 writer.
export const process_1_1_1_4 = Effect.gen(function* () {
  const w = yield* Writer_1_1
  yield* w.write({ process: "1.1.1.4", path: "strategy/business-concept/trends/instant-payments-adoption.json", kind: "trend-relationship", part: "relevance", value: "US instant-payment rails", at })
  yield* w.writeVenture({ process: "1.1.1.2", part: "industry", value: { id: "payments", version: 1 }, at })
  // @ts-expect-error venture-profile is owned by the venture, not by L2 1.1: it is written part by part through writeVenture
  yield* w.write({ process: "1.1.1.4", path: "venture.json", kind: "venture-profile", part: "name", value: "Acme", at })
  // @ts-expect-error legal_entity is written by 1.2.5, a process of L2 1.2, so the 1.1 writer cannot write it
  yield* w.writeVenture({ process: "1.1.1.2", part: "legal_entity", value: null, at })
  // @ts-expect-error a 1.2 process id cannot write through the 1.1 writer
  yield* w.write({ process: "1.2.5", path: "strategy/business-concept/jurisdictions.json", kind: "jurisdictions", part: "jurisdictions[]", value: ["US"], at })
})
// A 1.2 process: L2 1.2 owns no record kind yet, so its writer can write only its venture part.
export const process_1_2_5 = Effect.gen(function* () {
  const w = yield* Writer_1_2
  yield* w.writeVenture({ process: "1.2.5", part: "legal_entity", value: null, at })
  // @ts-expect-error company-relationship is owned by L2 1.1
  yield* w.write({ process: "1.2.5", path: "strategy/business-concept/companies/stripe.json", kind: "company-relationship", part: "relationships[]", value: [], at })
})
// What each program requires is exactly its own L2 writer.
export const needs_1_1: Effect.Effect<void, unknown, Writer_1_1> = process_1_1_1_4
export const needs_1_2: Effect.Effect<void, unknown, Writer_1_2> = process_1_2_5
// @ts-expect-error a 1.1 program cannot be satisfied by the 1.2 writer
export const wrong: Effect.Effect<void, unknown, Writer_1_2> = process_1_1_1_4

// @ts-expect-error 1.1.1.1 does not declare a read of the target segment
export const undeclaredRead = read("1.2/target-segment")
// @ts-expect-error 1.1.1.1 does not declare a write of the ICP
export const undeclaredWrite = write("3.1/icp", { state: "draft" })

import { OfferingReader, SourceFailed, run1_1_1, run1_1_1_10, type NothingDraft } from "../effect/one-one-one.ts"
import { Writer_1_1 as Writer11 } from "../effect/writers.ts"

const undeclaredChildError = Effect.gen(function* () {
  yield* new SourceFailed({ source: "web", reason: "down" })
  const wrote: NothingDraft = { state: "draft", wrote: 0 }
  return wrote
})
// @ts-expect-error 1.1.1.10 does not declare SourceFailed
export const badChildError: typeof run1_1_1_10 = undeclaredChildError

const undeclaredChildReq = Effect.gen(function* () {
  yield* OfferingReader
  return yield* run1_1_1_10
})
// @ts-expect-error 1.1.1.10 does not require the offering reader
export const badChildReq: typeof run1_1_1_10 = undeclaredChildReq

type RunSuccess = typeof run1_1_1 extends Effect.Effect<infer A, infer _E, infer _R> ? A : never
type HandRun = Effect.Effect<RunSuccess, SourceFailed, Writer11>
// @ts-expect-error the process error and requirement channels are the union of the children
export const mismatchedProcess: HandRun = run1_1_1
