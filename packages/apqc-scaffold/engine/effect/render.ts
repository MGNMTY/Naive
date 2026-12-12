// The render flow (decisions 3, 11, 16, 18): report.ts decodes its records with Effect Schema; the layouts above it (root > L1 > L2)
// wrap it; loading.ts shows the pending state. Sealed + "snapshot": rendered once into public/ as a fixed snapshot.
// Anything else renders on demand and is never saved, so public/ holds only versions someone could rely on.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { pathToFileURL } from "node:url"
import { Effect, Schema } from "effect"
import { instanceSchema, storedOf } from "./schema.ts"
import type { DecodedRecord, Frame, Layout, Loading, PendingInput, Report } from "./conventions.ts"
import { PROCESS_INPUTS } from "./inputs.ts"

const load = <T>(f: string) => Effect.promise(async () => ((await import(pathToFileURL(f).href)) as { default: T }).default)
const jsonFiles = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.name.startsWith("_") || e.name === "node_modules" ? [] : e.isDirectory() ? jsonFiles(join(dir, e.name)) : e.name.endsWith(".json") ? [join(dir, e.name)] : [])
export type Rendered = { readonly mode: "snapshot" | "on-demand"; readonly saved: string | null; readonly html: string }

export const renderReport = (ventureRoot: string, reportDir: string, today: string) => Effect.gen(function* () {
  const report = yield* load<Report>(join(ventureRoot, reportDir, "report.ts"))
  const segs = reportDir.split("/")
  const layouts: Layout[] = []
  for (let i = 0; i <= Math.min(2, segs.length); i++) { const f = join(ventureRoot, ...segs.slice(0, i), "layout.ts"); if (existsSync(f)) layouts.push(yield* load<Layout>(f)) }
  const loadingFile = join(ventureRoot, reportDir, "loading.ts")
  const loading = existsSync(loadingFile) ? yield* load<Loading>(loadingFile) : null
  const venture = JSON.parse(readFileSync(join(ventureRoot, "venture.json"), "utf8")) as { properties: { name: { state: string; value?: string } } }
  // decode every record of the report's kinds below its folder
  const records: DecodedRecord[] = []
  for (const f of jsonFiles(join(ventureRoot, reportDir))) {
    const raw = JSON.parse(readFileSync(f, "utf8")) as { kind?: string }
    if (!raw.kind || !report.kinds.includes(raw.kind)) continue
    const record = yield* Schema.decodeUnknownEffect(instanceSchema(storedOf(raw.kind, "tenant")))(raw)
    records.push({ path: f.slice(ventureRoot.length + 1), record })
  }
  // the newest baseline of the process the report belongs to, in the report's L2 folder
  const l2 = join(ventureRoot, ...segs.slice(0, 2))
  const manifests = jsonFiles(l2).map((f) => JSON.parse(readFileSync(f, "utf8")) as { kind?: string; process?: string; baseline?: number; state?: string; pins?: Record<string, Record<string, number>> })
    .filter((m) => m.kind === "baseline" && m.process === report.skill.baseline && typeof m.baseline === "number").sort((a, b) => a.baseline! - b.baseline!)
  const cur = manifests[manifests.length - 1]
  const state = cur?.state === "sealed" ? "sealed" : "draft"
  const pins = Object.entries(cur?.pins ?? {}).flatMap(([rec, ids]) => Object.entries(ids).map(([id, v]) => rec.replace(/\.catalog$/, "") + " " + id + " v" + v))
  const frame: Frame = { venture: venture.properties.name.state === "written" ? String(venture.properties.name.value) : "(unnamed)", title: report.skill.name, pins, state, date: today }
  const wrap = (inner: string) => layouts.reduceRight((acc, l) => l.frame(frame, acc), inner)
  if (report.render === "snapshot" && state === "sealed" && cur) {
    const out = join(ventureRoot, "public", reportDir, report.skill.id + "." + cur.process + "-v" + cur.baseline + ".html")
    const html = wrap(report.body(records))
    mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html)
    return { mode: "snapshot", saved: out.slice(ventureRoot.length + 1), html } satisfies Rendered
  }
  // pending: approved parts are done; draft parts are missing and wait on their writers
  const done: string[] = [], missing: string[] = [], waiting = new Set<string>()
  for (const r of records) for (const [w, rv] of Object.entries((r.record.review ?? {}) as Record<string, { state?: string }>)) {
    if (rv.state === "approved") done.push(r.path + " (" + w + ")"); else { missing.push(r.path + " (" + w + ", " + String(rv.state) + ")"); waiting.add(w) }
  }
  // decision 20: the upstream inputs of the baseline's process, with their need and whether a record of that kind exists yet
  const kindsHere = new Set<string>()
  for (const f of readdirSync(ventureRoot, { recursive: true }) as string[]) {
    if (!f.endsWith(".json") || f.split("/").some((x) => x.startsWith("_") || x === "public" || x === "node_modules")) continue
    try { kindsHere.add(String(JSON.parse(readFileSync(join(ventureRoot, f), "utf8")).kind)) } catch { /* not a record */ }
  }
  const decl = typeof cur?.process === "string" ? PROCESS_INPUTS[cur.process] : undefined
  const inputs: PendingInput[] = (decl?.inputs ?? []).map((i): PendingInput => ({ record: i.record, from: i.from, need: typeof i.need === "string" ? i.need : "pending", ready: kindsHere.has(i.record.split("/").pop()!) }))
  const pending = loading ? loading.pending({ report: report.skill.name, state: "baseline " + (cur ? cur.process + " v" + cur.baseline + " " + state : "none"), done, missing, waitingOn: [...waiting], inputs }) : ""
  return { mode: "on-demand", saved: null, html: wrap(pending + report.body(records)) } satisfies Rendered
})
