// Runs the conventions for real on acme (box only): templates build, proxy.ts refuses what it must, a failing process is retried,
// stopped, written as a failure record and traced as a span, the report renders on demand (draft) or into public/ (sealed),
// and route.ts serves records read-only. Run: node tools/prove_runtime.ts (from engine/). Prints one line per proof; exit 1 on any miss.
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { Cause, Effect, Exit, Layer, Schema } from "effect"
import * as NodeSdk from "@effect/opentelemetry/NodeSdk"
import { InMemorySpanExporter, SimpleSpanProcessor } from "@opentelemetry/sdk-trace"
import { proxyLayer } from "../effect/proxy.ts"
import { memoryStore, fileStore, readerFromStore } from "../effect/adapters.ts"
import { Proxy, StoreError, ProxyRejected } from "../effect/services.ts"
import { runProcess } from "../effect/run.ts"
import { renderReport } from "../effect/render.ts"
import { refusalOf, Refusal } from "../effect/refusal.ts"
import { startInputsLayer, StartInputs, PROCESS_INPUTS, sealGate } from "../effect/inputs.ts"
import { defineInputs } from "../effect/conventions.ts"
import type { ErrorBoundary, Route, Template } from "../effect/conventions.ts"

const scaffold = resolve(import.meta.dirname, "../..")
const venture = join(scaffold, "venture/acme")
let misses = 0
const check = (name: string, ok: boolean, detail = "") => { if (!ok) misses++; console.log((ok ? "ok    " : "MISS  ") + name + (detail ? "  | " + detail : "")) }
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "node_modules" ? [] : walk(join(d, e.name))) : [join(d, e.name)]))

// 1. every template builds a valid empty record
const templates = [...walk(venture), ...walk(join(scaffold, "engine/catalog"))].filter((f) => f.endsWith("/template.ts") && !f.includes("/_"))
let built = 0
for (const f of templates) { const t = ((await import(pathToFileURL(f).href)) as { default: Template }).default; if (Exit.isSuccess(await Effect.runPromiseExit(t.build))) built++ }
check("templates build a record that decodes with its kind's Schema", built === templates.length && built > 0, built + "/" + templates.length)

// 2. proxy.ts (gate 2) over an in-memory copy of acme
const files = new Map<string, unknown>()
for (const f of walk(venture)) { const rel = f.slice(venture.length + 1); files.set(rel, f.endsWith(".json") ? JSON.parse(readFileSync(f, "utf8")) : "text") }
const live = Layer.provideMerge(proxyLayer, memoryStore(files))
const at = "2026-12-12T19:00:00Z"
const tryWrite = (w: Parameters<typeof Proxy.Service["write"]>[0]) => Effect.runPromiseExit(Effect.gen(function* () { const p = yield* Proxy; yield* p.write(w) }).pipe(Effect.provide(live)))
const reason = (e: Exit.Exit<void, unknown>) => (Exit.isFailure(e) ? String((e.cause as unknown as { reasons?: { error?: { reason?: string } }[] }).reasons?.[0]?.error?.reason ?? JSON.stringify(Exit.isFailure(e) ? e.cause : "")) : "written")
const T = "strategy/business-concept/trends/instant-payments-adoption.json"
const cases: [string, Parameters<typeof tryWrite>[0], string][] = [
  ["the one writer of a part writes it", { process: "1.1.1.4", path: T, kind: "trend-relationship", part: "relevance", value: "US instant-payment rails", at }, "written"],
  ["a process that is not the part's writer", { process: "1.1.1.9", path: T, kind: "trend-relationship", part: "relevance", value: "x", at }, "not-part-writer"],
  ["a venture part by its writer, at the root", { process: "1.1.4.1", path: "venture.json", kind: "venture-profile", part: "name", value: "Acme", at }, "written"],
  ["a venture-owned kind below an L2 folder", { process: "1.1.4.1", path: "strategy/business-concept/venture.json", kind: "venture-profile", part: "name", value: "Acme", at }, "not-owner"],
  ["a 1.1 kind under another L2 folder", { process: "1.1.1.4", path: "strategy/business-strategy/x.json", kind: "trend-relationship", part: "relevance", value: "x", at }, "not-owner"],
  ["a folder that is not built (no README.md)", { process: "1.1.1.4", path: "products/x/y.json", kind: "trend-relationship", part: "relevance", value: "x", at }, "not-built"],
  ["a write into a _folder", { process: "1.1.1.4", path: "strategy/business-concept/_drafts/t.json", kind: "trend-relationship", part: "relevance", value: "x", at }, "ignored-folder"],
  ["a raw EIN in a sensitive field", { process: "1.2.5", path: "venture.json", kind: "venture-profile", part: "legal_entity", value: { name: "Acme Inc.", jurisdiction: "US-DE", tax_id: "12-3456789" }, at }, "raw-sensitive"],
  ["a vault reference in a sensitive field", { process: "1.2.5", path: "venture.json", kind: "venture-profile", part: "legal_entity", value: { name: "Acme Inc.", jurisdiction: "US-DE", tax_id: "vault://acme/legal/ein" }, at }, "written"],
  ["a value that does not decode", { process: "1.1.1.2", path: "venture.json", kind: "venture-profile", part: "industry", value: { id: "payments" }, at }, "invalid-value"],
]
for (const [name, w, want] of cases) { const got = reason(await tryWrite(w)); check("proxy: " + name + " -> " + want, got === want, got) }
const stored = files.get("venture.json") as { properties: Record<string, { value?: unknown }> }
check("proxy wrote the vault reference, never the raw value", JSON.stringify(stored.properties["legal_entity"]?.value).includes("vault://") && !JSON.stringify(files.get("venture.json")).includes("12-3456789"))

// 3. a process run is a span; error.ts retries a store outage, stops on a refused write, and writes a failure record
const exporter = new InMemorySpanExporter()
const tracing = NodeSdk.layer(() => ({ resource: { serviceName: "prove" }, spanProcessor: new SimpleSpanProcessor({ exporter }) }))
const boundary = ((await import(pathToFileURL(join(venture, "strategy/business-concept/error.ts")).href)) as { default: ErrorBoundary }).default
let n = 0
const flaky = Effect.suspend(() => (++n < 3 ? Effect.fail(new StoreError({ path: T, reason: "store down" })) : Effect.succeed("ok")))
const refused = Effect.fail(new ProxyRejected({ reason: "not-owner", process: "1.1.1.5", path: "x", detail: "test", refusal: refusalOf("not-owner", { refused: "write x", process: "1.1.1.5", explanation: "test" }) }))
const spec = (process: string) => ({ process, l2Folder: "strategy/business-concept", boundary, at: () => at })
const both = Effect.gen(function* () { const a = yield* runProcess(spec("1.1.1.4"), flaky); const b = yield* runProcess(spec("1.1.1.5"), refused); return [a, b, exporter.getFinishedSpans().map((s) => s.name), exporter.getFinishedSpans().map((s) => s.name + ": " + s.events.map((e) => e.name + "=" + String(e.name === "naive.next-action" ? e.attributes?.["naive.action"] : e.attributes?.["naive.rule"])).join(", "))] as const })   // read the spans before the layer shuts the exporter down
const [o1, o2, spans, events] = await Effect.runPromise(both.pipe(Effect.provide(Layer.mergeAll(live, tracing))))
check("error.ts retries a StoreError with its Schedule, then the run succeeds", o1.outcome === "done" && n === 3, o1.outcome + " after " + n + " attempts")
check("error.ts stops on a ProxyRejected", o2.outcome === "stopped", o2.outcome)
const fl = files.get("strategy/business-concept/failures.json") as { properties: Record<string, { state: string; value?: { process: string; trace_id: string; action: string }[]; writer?: string }> }
const entry = fl.properties["failures[]"]?.value?.[0]
check("the failure is a record owned by 1.1, written by the error boundary, carrying its trace id", fl.properties["failures[]"]?.writer === "platform:error-boundary" && entry?.process === "1.1.1.5" && entry.action === "stop" && /^[0-9a-f]{32}$/.test(entry.trace_id), JSON.stringify(entry))
check("each process run is one span", spans.includes("process 1.1.1.4") && spans.includes("process 1.1.1.5"), spans.join(", "))

// 4. render flow: the draft renders on demand and is never saved; a sealed copy renders once into public/
const r1 = await Effect.runPromise(renderReport(venture, "strategy/business-concept/companies", "2026-12-12"))
check("draft baseline: report renders on demand, framed by both layouts, with its pending state; nothing saved", r1.mode === "on-demand" && r1.saved === null && r1.html.includes("<h1>Acme</h1>") && r1.html.includes("data-l2=\"1.1\"") && r1.html.includes("Waiting on") && r1.html.includes("stripe") && readdirSync(join(venture, "public")).join() === "README.md", r1.html.length + " chars")
const tmp = mkdtempSync(join(scaffold, ".prove-runtime-")); cpSync(venture, tmp, { recursive: true })   // inside the scaffold, so @naive/engine resolves
const bm = join(tmp, "strategy/business-concept/baselines/1.1.1-v1.json"); const m = JSON.parse(readFileSync(bm, "utf8")); m.state = "sealed"; writeFileSync(bm, JSON.stringify(m, null, 2))
const r2 = await Effect.runPromise(renderReport(tmp, "strategy/business-concept/companies", "2026-12-12"))
check("sealed baseline (temp copy): report renders once into public/ as a snapshot", r2.mode === "snapshot" && r2.saved === "public/strategy/business-concept/companies/competitor-landscape.1.1.1-v1.html" && existsSync(join(tmp, r2.saved!)), String(r2.saved))
rmSync(tmp, { recursive: true })

// 5. route.ts serves the L2 folder's records read-only, never from a _folder
const route = ((await import(pathToFileURL(join(venture, "strategy/business-concept/route.ts")).href)) as { default: Route }).default
const served = await Effect.runPromise(route.GET({}).pipe(Effect.provide(Layer.provide(readerFromStore, fileStore(venture)))))
check("route.ts serves the folder's records (read-only; RecordReader has no write)", served.length >= 8, served.length + " records")

// 6. decision 20: a start input is a required service; its Layer fails with NotReady while the input is missing.
//    The 1.1.1 labels are pending, so this proof uses its own declaration; loading.ts lists the real inputs as pending.
const reader = Layer.provide(readerFromStore, fileStore(venture))
const pathOf = (rec: string) => (rec === "venture/venture-profile" ? "venture.json" : "strategy/business-concept/" + rec.split("/").pop() + ".json")
const decl = (record: string) => defineInputs({ process: "1.1.1", inputs: [{ record, from: ["1.1.4.1"], need: "start", readBy: ["1.1.1.5"] }] })
const needs = Effect.gen(function* () { return (yield* StartInputs).ready })
const okRun = await Effect.runPromiseExit(needs.pipe(Effect.provide(Layer.provide(startInputsLayer(decl("venture/venture-profile"), pathOf), reader))))
const noRun = await Effect.runPromiseExit(needs.pipe(Effect.provide(Layer.provide(startInputsLayer(decl("1.1/problem"), pathOf), reader))))
const tagOfExit = (e: typeof noRun) => (Exit.isFailure(e) ? JSON.stringify(e.cause).match(/"_tag":"(NotReady)"/)?.[1] ?? "other failure" : "success")
check("start input present: the process gets its StartInputs service and runs", Exit.isSuccess(okRun), Exit.isSuccess(okRun) ? okRun.value.join(", ") : "")
check("start input missing: the Layer fails with NotReady, so the process cannot run at all, not even a draft", tagOfExit(noRun) === "NotReady", tagOfExit(noRun))
check("loading.ts lists 1.1.1's start inputs as offering and ICP, and the other inputs as seal", r1.html.includes("Inputs missing") && r1.html.includes("3.1/icp (needed to start; from 3.1.1.2)") && r1.html.includes("3.2/offering (needed to start; from 3.2.1.1)") && PROCESS_INPUTS["1.1.1"]!.inputs.length === 9, PROCESS_INPUTS["1.1.1"]!.inputs.length + " inputs")

// 7. decision 21: no gate fails silently. Each refusal is a typed error carrying a complete Refusal, traced with the next action.
const errOf = (e: Exit.Exit<unknown, unknown>): { readonly refusal?: Refusal } | null => (Exit.isFailure(e) ? (Cause.squash(e.cause) as { readonly refusal?: Refusal }) : null)
const pw = errOf(await tryWrite({ process: "1.1.1.9", path: T, kind: "trend-relationship", part: "relevance", value: "x", at }))?.refusal
check("proxy refusal explains itself: what, rule, process, next actions", pw?.gate === "proxy" && pw?.rule === "C24" && pw?.process === "1.1.1.9" && pw?.refused.includes(T) && pw?.next.join() === "escalate", JSON.stringify(pw))
const nr = errOf(noRun)?.refusal
check("NotReady refusal names the missing start input and who owns it", nr?.gate === "start-input" && nr?.rule === "C37" && nr?.missing?.input === "1.1/problem" && nr?.missing?.ownedBy.join() === "1.1.4.1" && nr?.next.join() === "wait,escalate", JSON.stringify(nr))
const sealDecl = defineInputs({ process: "1.1.1", inputs: [{ record: "1.2/icp", from: ["1.2"], need: "seal", readBy: ["1.1.1.2"] }] })
const sr = errOf(await Effect.runPromiseExit(sealGate(sealDecl, "1.1.1-v1", () => false)))?.refusal
const sOk = await Effect.runPromiseExit(sealGate(sealDecl, "1.1.1-v1", () => true))
check("seal refused while a seal input is unsealed, with the input, its owner and draft/wait/escalate; allowed once it is sealed", sr?.gate === "seal" && sr?.missing?.ownedBy.join() === "1.2" && sr?.next.join() === "draft,wait,escalate" && Exit.isSuccess(sOk), JSON.stringify(sr))
const ev = events.find((x) => x.startsWith("process 1.1.1.5:")) ?? ""
check("the refusal and the next action are span events under the process run span", ev.includes("naive.refusal=C25") && ev.includes("naive.next-action=stop"), ev)
const partial = Schema.decodeUnknownExit(Refusal)({ gate: "proxy", refused: "write x", rule: "C25", process: "1.1.1.5", explanation: "x", missing: null })
const emptyNext = Schema.decodeUnknownExit(Refusal)({ gate: "proxy", refused: "write x", rule: "C25", process: "1.1.1.5", explanation: "x", missing: null, next: [] })
check("a refusal missing a required field (next) or with no next action cannot be built", Exit.isFailure(partial) && Exit.isFailure(emptyNext))
console.log(misses === 0 ? "RUNTIME PASS" : "RUNTIME FAIL " + misses)
if (misses) process.exit(1)
