// The services every reserved file talks to (conventions, decisions 1, 5, 10). Context.Service is Effect 4's name for Context.Tag.
import { Context, Data, Effect, Redacted } from "effect"
import type { Refusal } from "./refusal.ts"

export class StoreError extends Data.TaggedError("StoreError")<{ readonly path: string; readonly reason: string }> {}
export class VaultError extends Data.TaggedError("VaultError")<{ readonly ref: string; readonly reason: string }> {}
// Why proxy.ts refused a write. Each reason is one rule of the conventions.
export type RejectReason =
  | "ignored-folder"    // decision 7a: a _folder is never read or written by Naive
  | "not-built"         // decision 9: an L1 or L2 folder without README.md is not built yet
  | "not-owner"         // R1/C25: the record's kind is not owned by the folder it would be written to
  | "not-part-writer"   // R1/C24: the process is not the one writer of that part
  | "raw-sensitive"     // decision 7c: a sensitive field may hold only a vault reference
  | "invalid-value"     // the value does not decode with the kind's Schema
  | "unknown-kind"
// Decision 21: the error carries a Refusal (refusal.ts): what was refused, the rule, what is missing, the next actions allowed.
export class ProxyRejected extends Data.TaggedError("ProxyRejected")<{ readonly reason: RejectReason; readonly process: string; readonly path: string; readonly detail: string; readonly refusal: Refusal }> {}

// Bring-your-own record store (a folder, a database, a bucket). Paths are relative to the venture root.
export class RecordStore extends Context.Service<RecordStore, {
  readonly read: (path: string) => Effect.Effect<unknown | undefined, StoreError>
  readonly write: (path: string, record: unknown) => Effect.Effect<void, StoreError>
  readonly exists: (path: string) => Effect.Effect<boolean, StoreError>
  readonly list: (dir: string) => Effect.Effect<readonly string[], StoreError>
}>()("naive/RecordStore") {}

// Bring-your-own vault for sensitive personal data. The tree holds only vault:// references.
export class Vault extends Context.Service<Vault, {
  readonly resolve: (ref: string) => Effect.Effect<Redacted.Redacted<string>, VaultError>
}>()("naive/Vault") {}

// One write of one part, by one process.
export type WriteRequest = {
  readonly process: string
  readonly path: string                // relative to the venture root, e.g. strategy/business-concept/trends/instant-payments-adoption.json
  readonly kind: string
  readonly part: string
  readonly value: unknown
  readonly at: string
}
// proxy.ts provides this: the only way to write. It wraps the RecordStore.
export class Proxy extends Context.Service<Proxy, {
  readonly write: (w: WriteRequest) => Effect.Effect<void, ProxyRejected | StoreError>
}>()("naive/Proxy") {}

// Read-only access for route.ts, sitemap.ts and report.ts. It has no write method, so a route cannot write.
export class RecordReader extends Context.Service<RecordReader, {
  readonly read: (path: string) => Effect.Effect<unknown | undefined, StoreError>
  readonly list: (dir: string) => Effect.Effect<readonly string[], StoreError>
}>()("naive/RecordReader") {}
