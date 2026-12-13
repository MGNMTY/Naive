// The reserved code files of a venture (conventions of Dec 12, 2026): Next.js gives the names, Effect what they do.
// Each reserved file default-exports a value that satisfies its type here; the checker (C27) checks the "satisfies <Type>",
// and tsc checks the value. The table of names and places is in ../conventions.ts (RESERVED_CODE_FILES).
import { Effect, Layer, Schedule, Schema } from "effect"
import type { Resource } from "@effect/opentelemetry"
import type { SpanExporter } from "@opentelemetry/sdk-trace-base"
import type { Scope, Undefined } from "../model.ts"
import type { ReportSkill } from "../report-skills/competitor-landscape.ts"
import { emptyOf, instanceSchema, storedOf } from "./schema.ts"
import { RecordReader, RecordStore, Vault } from "./services.ts"
import type { Proxy, StoreError } from "./services.ts"

// naive.config.ts (like next.config): wiring only. Picks the bring-your-own adapters; never holds venture facts.
export interface NaiveConfig {
  readonly recordStore: Layer.Layer<RecordStore>
  readonly vault: Layer.Layer<Vault, unknown>
  readonly traceExporter: SpanExporter
}
// instrumentation.ts: one OpenTelemetry tracing Layer (@effect/opentelemetry), provided once; each process run is a span.
export type Instrumentation = Layer.Layer<Resource.Resource>
// proxy.ts: the record-store Layer every write goes through.
export type ProxyModule = Layer.Layer<Proxy, never, RecordStore>

// error.ts (optional, nearest one above a process) and global-error.ts (required, at the root).
export type ProcessErrorTag = "ProxyRejected" | "StoreError" | "VaultError" | "SchemaError" | "NotReady" | "Defect"
export type Action = "retry" | "fallback" | "stop"
export interface ErrorBoundary {
  readonly on: Partial<Readonly<Record<ProcessErrorTag, Action>>>
  readonly otherwise: Action
  readonly schedule: Schedule.Schedule<unknown>          // how a "retry" retries
}
// layout.ts (root, L1, L2): the shared frame of every report rendered beneath it. Reports only; never process services.
export interface Frame { readonly venture: string; readonly title: string; readonly pins: readonly string[]; readonly state: "draft" | "sealed"; readonly date: string }
export interface Layout { readonly frame: (f: Frame, inner: string) => string }

// report.ts: decodes records with Effect Schema and renders one report. Like Next.js "dynamic", it declares its render mode:
//   "snapshot"  (default) sealed baselines are rendered once into public/; drafts render on demand and are never saved
//   "on-demand" a live view: always rendered on request, never saved
export interface DecodedRecord { readonly path: string; readonly record: Readonly<Record<string, unknown>> }
export interface Report {
  readonly skill: ReportSkill
  readonly render: "snapshot" | "on-demand"
  readonly kinds: readonly string[]                       // the record kinds it decodes, below its folder
  readonly body: (records: readonly DecodedRecord[]) => string
}
// loading.ts: a report's pending state: what is done, what is missing, who it waits on.
// inputs: the upstream inputs of the baseline's process (decision 20), each with its need and whether it exists yet.
export interface PendingInput { readonly record: string; readonly from: readonly string[]; readonly need: InputNeed | "pending"; readonly ready: boolean }
export interface Pending { readonly report: string; readonly state: string; readonly done: readonly string[]; readonly missing: readonly string[]; readonly waitingOn: readonly string[]; readonly inputs: readonly PendingInput[] }
export interface Loading { readonly pending: (p: Pending) => string }

// template.ts: the folder's new-record starter. Builds a valid empty record from the kind's Schema (replaces _empty.json).
export interface Template { readonly kind: string; readonly scope: Scope; readonly build: Effect.Effect<Readonly<Record<string, unknown>>, Schema.SchemaError> }
export const template = (kind: string, scope: Scope = "tenant"): Template => {
  const st = storedOf(kind, scope)
  return { kind, scope, build: Effect.as(Schema.decodeUnknownEffect(instanceSchema(st))(emptyOf(st)), emptyOf(st)) }
}
// A baseline pin manifest is not a stored record; its template builds the empty manifest of one process.
const BaselineManifest = Schema.Struct({ kind: Schema.Literal("baseline"), scope: Schema.Literal("tenant"), tenant: Schema.Null, process: Schema.NonEmptyString, baseline: Schema.Null, state: Schema.Literal("draft"), pins: Schema.Record(Schema.String, Schema.Unknown), previous_sha256: Schema.Null })
export const baselineTemplate = (process: string): Template => {
  const empty = { kind: "baseline", scope: "tenant", tenant: null, process, baseline: null, state: "draft", pins: {}, previous_sha256: null }
  return { kind: "baseline", scope: "tenant", build: Effect.as(Schema.decodeUnknownEffect(BaselineManifest)(empty), empty) }
}

// route.ts: serves a folder's records to apps and the platform, read-only. It can require only RecordReader (no write method).
// Sensitive fields hold only vault:// references, so a route never serves a sensitive value.
export interface Route { readonly GET: (q: { readonly kind?: string }) => Effect.Effect<readonly unknown[], StoreError, RecordReader> }
export const serveFolder = (dir: string): Route => ({
  GET: (q) => Effect.gen(function* () {
    const r = yield* RecordReader
    const files = (yield* r.list(dir)).filter((f) => f.endsWith(".json") && !f.split("/").some((s) => s.startsWith("_")))
    const out: unknown[] = []
    for (const f of files) { const d = (yield* r.read(f)) as { kind?: string } | undefined; if (d && (q.kind === undefined || d.kind === q.kind)) out.push(d) }
    return out
  }),
})
// sitemap.ts: the table of contents of public/. robots.ts: which public/ reports the platform may show outside the venture.
export interface Sitemap { readonly build: Effect.Effect<readonly { readonly path: string }[], StoreError, RecordReader> }
export const publicSitemap: Sitemap = {
  build: Effect.gen(function* () {
    const r = yield* RecordReader
    return (yield* r.list("public")).filter((f) => !f.endsWith("README.md")).map((path) => ({ path }))
  }),
}
export interface Robots { readonly public: readonly string[] }      // paths under public/; empty = private (the default)
// icon.ts, opengraph-image.ts at the root: pointers to brand-asset records owned by an L2 of PCF 3.0 (which L2: not decided).
export interface AssetPointer { readonly points_to: string }

// Small helpers for report.ts, layout.ts and loading.ts.
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
export const cellValue = (c: unknown): string => {
  const x = c as { state?: string; value?: unknown } | undefined
  return x?.state === "written" ? (x.value === null ? "none" : String(x.value)) : "unwritten"
}

// inputs.ts (beside a process's element.ts; decision 20): each upstream input is needed to start or needed to seal.
//   "start" a required Effect service. A draft of the record satisfies it. NotReady while the record does not exist,
//           so the process cannot run at all until that draft is there.
//   "seal"  drafts run without it; a baseline seals only once the input is itself sealed (checker C37)
export type InputNeed = "start" | "seal"
export interface ProcessInput { readonly record: string; readonly from: readonly string[]; readonly need: InputNeed | Undefined; readonly readBy: readonly string[] }
export interface ProcessInputs { readonly process: string; readonly inputs: readonly ProcessInput[] }
export const defineInputs = <const P extends ProcessInputs>(p: P): P => p
