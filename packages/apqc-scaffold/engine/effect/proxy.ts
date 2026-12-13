// proxy.ts logic (conventions, decision 5): the record-store Layer every write goes through. Gate 2 of 3:
//   gate 1 compiler (writers.ts), gate 2 this proxy at runtime, gate 3 the checker after the fact (tools/check.ts).
// It refuses: a write into a _folder (7a), into a folder that is not built (9), of a kind its folder does not own (R1, C25),
// of a part by a process that is not its one writer (R1, C24), of a raw value in a sensitive field (7c), of a value that does not decode.
import { Effect, Layer, Schema } from "effect"
import { isUndefined, slugOf, writersOf, rawSensitiveKind, VAULT_REF } from "../model.ts"
import type { ValueType, Undefined } from "../model.ts"
import { L1_FOLDERS, VENTURE, VENTURE_ROOT_FILES, l2IdOfFolders } from "../conventions.ts"
import { schemas, stored } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts"
import { valueSchema, emptyOf } from "./schema.ts"
import { Proxy, ProxyRejected, RecordStore } from "./services.ts"
import { REFUSALS, refusalOf } from "./refusal.ts"
import type { RejectReason, WriteRequest } from "./services.ts"

// The first sensitive field of a value that holds something other than a vault reference.
const rawAt = (t: ValueType | Undefined, v: unknown, at: string): string | null => {
  if (isUndefined(t) || v === null || v === undefined) return null
  if (t.kind === "vault-ref") return typeof v === "string" && VAULT_REF.test(v) ? null : (at || "(value)") + " holds " + rawSensitiveKind(v)
  if (t.kind === "list" && Array.isArray(v)) { for (const x of v) { const r = rawAt(t.of, x, at + "[]"); if (r) return r } return null }
  if (t.kind === "object" && typeof v === "object") { for (const [k, ft] of Object.entries(t.fields)) { const r = rawAt(ft, (v as Record<string, unknown>)[k], at ? at + "." + k : k); if (r) return r } }
  return null
}
const L1_NAMES = new Set(L1_FOLDERS.map((x) => x.folder))

export const proxyLayer: Layer.Layer<Proxy, never, RecordStore> = Layer.effect(Proxy, Effect.gen(function* () {
  const store = yield* RecordStore
  const reject = (w: WriteRequest, reason: RejectReason, detail: string) =>
    Effect.fail(new ProxyRejected({ reason, process: w.process, path: w.path, detail, refusal: refusalOf(reason, { refused: "write " + w.path + " part " + w.part + " (kind " + w.kind + ")", process: w.process, explanation: detail + " (" + REFUSALS[reason].means + ")" }) }))
  const built = (dir: string) => store.exists(dir + "/README.md")
  const write = (w: WriteRequest) => Effect.gen(function* () {
    const segs = w.path.split("/"), dirs = segs.slice(0, -1), name = segs[segs.length - 1]!
    if (dirs.some((d) => d.startsWith("_"))) return yield* reject(w, "ignored-folder", "a _folder is committed but never read or written by Naive")
    const st = stored.find((x) => slugOf(x.logical) === w.kind && x.scope === "tenant")
    if (!st) return yield* reject(w, "unknown-kind", w.kind)
    const owner = schemas.find((x) => x.id === st.logical)?.owner
    if (dirs.length === 0) {
      if (VENTURE_ROOT_FILES[name] !== w.kind || owner !== VENTURE) return yield* reject(w, "not-owner", "only the reserved venture-owned files sit at the venture root")
    } else {
      if (!L1_NAMES.has(dirs[0]!) || !(yield* built(dirs[0]!))) return yield* reject(w, "not-built", dirs[0] + "/ has no README.md")
      const l2 = dirs.length >= 2 ? l2IdOfFolders(dirs[0]!, dirs[1]!) : null
      if (l2 === null) return yield* reject(w, dirs.length < 2 ? "not-owner" : "not-built", dirs.length < 2 ? "records sit below an L2 folder" : dirs[1] + " is not an L2 folder of " + dirs[0])
      if (!(yield* built(dirs[0] + "/" + dirs[1]))) return yield* reject(w, "not-built", dirs[0] + "/" + dirs[1] + "/ has no README.md")
      if (owner !== l2) return yield* reject(w, "not-owner", w.kind + " is owned by " + String(owner) + ", not by L2 " + l2)
    }
    const spec = st.properties[w.part]
    if (!spec) return yield* reject(w, "invalid-value", "no part " + w.part + " in " + w.kind)
    if (!writersOf(spec.writer).includes(w.process as never)) return yield* reject(w, "not-part-writer", w.part + " is written by " + writersOf(spec.writer).join(" or "))
    const raw = isUndefined(spec.type) ? null : rawAt(spec.type, w.value, "")
    if (raw) return yield* reject(w, "raw-sensitive", w.part + ": " + raw + "; store it in the vault and write its vault:// reference")
    const ok = Schema.is(spec.none ? Schema.NullOr(valueSchema(spec.type)) : valueSchema(spec.type))(w.value)
    if (!ok) return yield* reject(w, "invalid-value", w.part + " does not decode with the " + w.kind + " Schema")
    const cur = ((yield* store.read(w.path)) ?? emptyOf(st)) as { properties: Record<string, unknown>; review: Record<string, unknown> }
    yield* store.write(w.path, { ...cur, properties: { ...cur.properties, [w.part]: { state: "written", value: w.value, writer: w.process, at: w.at } }, review: { ...cur.review, [w.process]: { state: "draft" } } })
  })
  return { write }
}))
