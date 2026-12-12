// Bring-your-own adapters that naive.config.ts picks (decision 10). Each is an Effect Layer.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs"
import { join, dirname } from "node:path"
import { Config, Effect, Layer, Redacted } from "effect"
import { RecordReader, RecordStore, StoreError, Vault, VaultError } from "./services.ts"

const walk = (root: string, dir: string): string[] => {
  const abs = join(root, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" ? [] : e.isDirectory() ? walk(root, join(dir, e.name)) : [join(dir, e.name)]))
}
// A folder on disk: the venture tree itself.
export const fileStore = (root: string): Layer.Layer<RecordStore> => Layer.succeed(RecordStore, {
  read: (p) => Effect.try({ try: () => (existsSync(join(root, p)) ? JSON.parse(readFileSync(join(root, p), "utf8")) as unknown : undefined), catch: (e) => new StoreError({ path: p, reason: String(e) }) }),
  write: (p, r) => Effect.try({ try: () => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), JSON.stringify(r, null, 2) + "\n") }, catch: (e) => new StoreError({ path: p, reason: String(e) }) }),
  exists: (p) => Effect.sync(() => existsSync(join(root, p))),
  list: (d) => Effect.sync(() => walk(root, d)),
})
// In memory, for tests and previews.
export const memoryStore = (files: Map<string, unknown>): Layer.Layer<RecordStore> => Layer.succeed(RecordStore, {
  read: (p) => Effect.sync(() => files.get(p)),
  write: (p, r) => Effect.sync(() => { files.set(p, r) }),
  exists: (p) => Effect.sync(() => files.has(p)),
  list: (d) => Effect.sync(() => [...files.keys()].filter((k) => k.startsWith(d + "/"))),
})
// The read-only view route.ts, sitemap.ts and report.ts get: the same store, without write.
export const readerFromStore: Layer.Layer<RecordReader, never, RecordStore> = Layer.effect(RecordReader, Effect.gen(function* () {
  const s = yield* RecordStore
  return { read: s.read, list: s.list }
}))
// A vault reached with a token from the environment. The token is Redacted: never logged, never in the tree.
export const envVault: Layer.Layer<Vault, unknown> = Layer.effect(Vault, Effect.gen(function* () {
  const token = yield* Config.Redacted("NAIVE_VAULT_TOKEN")
  return { resolve: (ref) => (Redacted.value(token).length > 0 ? Effect.succeed(Redacted.make("resolved:" + ref)) : Effect.fail(new VaultError({ ref, reason: "no token" }))) }
}))
export const memoryVault = (secrets: ReadonlyMap<string, string>): Layer.Layer<Vault> => Layer.succeed(Vault, {
  resolve: (ref) => { const v = secrets.get(ref); return v === undefined ? Effect.fail(new VaultError({ ref, reason: "not found" })) : Effect.succeed(Redacted.make(v)) },
})
