// An element's Effect function, derived from the reads and writes it declares.
// The verb is the function. The noun is the record id it reads or writes. The adjective is the state, here "draft".
// A read or a write the declaration does not name does not type-check. The body is a stub that returns a draft.
// Running it requires StartInputs, so a missing start input fails in that layer with NotReady and the refusal it carries.
import { Effect } from "effect"
import type { ElementDecl } from "../model.ts"
import { StartInputs } from "./inputs.ts"

type RecordOf<T> = T extends { readonly record: infer R } ? (R extends string ? R : never) : never

export const activity = <const E extends ElementDecl>(element: E) => {
  type ReadId = RecordOf<E["reads"][number]>
  type WriteId = RecordOf<E["writes"][number]>
  const read = <R extends ReadId>(record: R) => Effect.succeed({ record })
  const write = <W extends WriteId>(record: W, draft: { readonly state: "draft" }) => Effect.succeed({ record, state: draft.state })
  const run = Effect.gen(function* () {
    const started = yield* StartInputs
    const first = element.writes[0]
    return { state: "draft" as const, record: first ? String(first.record) : element.id, ready: started.ready }
  })
  return { read, write, run }
}
