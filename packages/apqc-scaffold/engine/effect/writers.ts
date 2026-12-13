// Gate 1 of 3 (conventions, decision 6): each process's code can require only its own L2's writer service.
// The service's write accepts only kinds owned by that L2, and only venture parts whose one writer is in that L2,
// so a write to a record the process does not own fails to compile. The types are read off the record schemas themselves.
import { Context, Effect, Layer } from "effect"
import type { schemas } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts"
import { Proxy } from "./services.ts"
import type { ProxyRejected, StoreError } from "./services.ts"

type AnySchema = (typeof schemas)[number]
type KindOf<S> = S extends { readonly id: `${string}/${infer K}` } ? K : never
export type KindsOwnedBy<L2 extends string> = KindOf<Extract<AnySchema, { readonly owner: L2 }>>
type VentureProfile = Extract<AnySchema, { readonly owner: "venture" }>
export type VenturePartsWrittenIn<L2 extends string> = {
  [K in keyof VentureProfile["properties"]]: VentureProfile["properties"][K] extends { readonly writer: `${L2}.${string}` } ? K : never
}[keyof VentureProfile["properties"]]
export type ProcessOf<L2 extends string> = `${L2}.${string}`

export interface L2Writer<L2 extends string> {
  readonly l2: L2
  readonly write: <K extends KindsOwnedBy<L2>>(w: { readonly process: ProcessOf<L2>; readonly path: string; readonly kind: K; readonly part: string; readonly value: unknown; readonly at: string }) => Effect.Effect<void, ProxyRejected | StoreError>
  readonly writeVenture: <P extends VenturePartsWrittenIn<L2>>(w: { readonly process: ProcessOf<L2>; readonly part: P; readonly value: unknown; readonly at: string }) => Effect.Effect<void, ProxyRejected | StoreError>
}
export class Writer_1_1 extends Context.Service<Writer_1_1, L2Writer<"1.1">>()("naive/writer/1.1") {}
export class Writer_1_2 extends Context.Service<Writer_1_2, L2Writer<"1.2">>()("naive/writer/1.2") {}

const make = <L2 extends string>(l2: L2) => Effect.gen(function* () {
  const p = yield* Proxy
  const w: L2Writer<L2> = {
    l2,
    write: (x) => p.write(x),
    writeVenture: (x) => p.write({ ...x, path: "venture.json", kind: "venture-profile", part: String(x.part) }),
  }
  return w
})
export const writer_1_1: Layer.Layer<Writer_1_1, never, Proxy> = Layer.effect(Writer_1_1, make("1.1"))
export const writer_1_2: Layer.Layer<Writer_1_2, never, Proxy> = Layer.effect(Writer_1_2, make("1.2"))
