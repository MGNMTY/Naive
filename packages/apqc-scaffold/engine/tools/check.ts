// Checker for the 1.1.1 scaffold. Run: node tools/check.ts
// Rules checked:
//   C1  every property has exactly one writer, or is marked UNDEFINED
//   C2  every writer is an element of 1.1.1 (platform writers are a named, reported exception),
//       and element.writes agrees with the property writers both ways
//   C3  every read points at an existing property (own schema, or a pointer record's known properties)
//   C4  no instance contains UNDEFINED, and every instance fits its schema
//   C8  the venture tree holds records (.json), READMEs (.md), reserved code files and root package files; public/ for rendered reports
//   C13 catalog company properties are written only by naive.catalog-writer
//   C14 catalog company versions are append-only: consecutive, hash chain intact, lock anchors the tip
//   C15 every pinned catalog company version exists
//   C12 roles: entry properties name exactly one writer per role; each entry has a written role; each entry cell's writer
//       is the writer its entry's role picks; entries are keyed by (against, company) without duplicates
//   C11 the venture tree holds no catalog instance, and the 13 function folders exist with READMEs
//   C9  every field a report skill reads exists in the schema
//   C10 standard reports read only records in their baseline; every essential record of a baseline has a stored schema
//   C16..C19 landscape derived; baseline pins; sealed baselines immutable; reports render from pins
//   C24 every record has an owner that is an L2 process group id or "venture"; every part names exactly one writer, inside the owner's L2
//   C25 a record sits where its kind's owner says: venture root (reserved names) or anywhere below its owner's fixed L2 folder; depth and folder names below L2 are free
// Conventions of Dec 12, 2026 (pt906u): naming from Next.js, behaviour from Effect.
//   C26 reserved code files sit only where the convention allows; the required root files exist; no other code in the venture
//   C27 every reserved code file default-exports a value that "satisfies" its convention type; report.ts declares its render mode;
//       route.ts never writes; naive.config.ts holds wiring only, never venture facts
//   C28 template.ts replaces _empty.json: every keyed kind has a template, each template builds a record that decodes with its
//       kind's Schema, a template's folder holds records of its kind only, and every record's kind has a template in its L2 folder
//   C29 _folders are committed but ignored; the underscore marks folders only, so no file name starts with _
//   C30 secrets: .env and .env.* are git-ignored, .env.example holds names only, venture code reads secrets only via Config.Redacted
//   C31 sensitive personal data: a field whose name is sensitive is typed vaultRef(); a sensitive field holds only a vault:// reference
//   C32 the venture is a workspace package: exports only venture.json, public/ and route.ts; imports and dependencies go one way
//   C33 an L1 or L2 folder is built only once its README.md exists; nothing else may sit in a folder that is not built
//   C34 public/ (root only) holds sealed snapshots of a report.ts (and assets/); the retired reports/ folder is gone
//   C35 icon.ts and opengraph-image.ts point to existing brand-asset records owned by an L2 of PCF 3.0
//   C36 every L2 whose kinds are written by processes owns a failures kind written by the error boundary; every L2 folder that
//       holds such records has its failures record; failure entries belong to that L2's processes
//   C37 inputs.ts declares every upstream input of the process as needed to start or to seal (UNDEFINED while pending);
//       a draft satisfies a start input; a baseline is sealed only when every seal input is itself sealed (decision 20)
//   C38 no gate fails silently: every refusal a run-time gate can raise builds a complete Refusal (gate, what, rule, process,
//       explanation, missing input and owner, next actions) naming a rule enforced here, and every gate error carries one (decision 21)
//   C39 the start graph has no cycle. C40 the seal graph has no cycle. A @prior writer is an earlier round, not an edge.
//   C41 a start input's writer is not mapped to a later phase than the reader.
//   C42 every start input names a scope (offering, customer, industry, where) or is listed with a reason.
//   C43 every element the derived Discovery exit needs is in the Discovery mapping.
//   C44 the scaffold engine and the scaffold design docs do not use the retired goals term.
//   C45 every input of 1.1.1 names at least one producing process id.
//   C20 every industry and industry-regulation cell uses one adopted scale (scales.ts), each level described (answer 5)
//   C21 approval applies to records only: catalog versions are approved by naive, venture parts by the venture,
//       and a sealed baseline needs every pinned record approved (answer 6)
//   C22 company products have stable ids; a relationship's against_company_product exists in its pinned company version (answer 9)
//   C23 an industry-regulation id is <industry>--<jurisdiction> and its industry exists in the catalog (answer 4)
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { createHash } from "node:crypto"
import { dirname, extname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { Cause, Effect, Exit } from "effect"
//   C5  every property has exactly one scope (catalog or tenant) or is marked UNDEFINED, in the classification list
//   C6  every tenant record has a valid pointer to a catalog record
//   C7  catalog records hold no tenant-relative property, and tenant records no catalog property (by the classification list)
import { isUndefined, isOpen, conforms, slugOf, isByRole, isByCategory, writerFor, writersOf, ROLES, VERSIONED_CATALOG, TENANT_POINTER_FIELD } from "../model.ts"
import { SCALES, CELL_SCALE, levelsOf } from "../scales.ts"
import { L1_FOLDERS, L2_FOLDERS, VENTURE, VENTURE_ROOT_FILES, RESERVED_FILES, RESERVED_CODE_FILES, ROOT_FILES, PUBLIC_FOLDER, RETIRED_FOLDERS, IMPORT_ALLOWED, DEPENDENCY_ALLOWED, SENSITIVE_FIELD_NAMES } from "../conventions.ts"
import { externalWriters } from "../external-writers.ts"
import { cyclesOf, deriveDiscovery, edgesOf, laterPhaseStarts, scopeMisses } from "../graph.ts"
import type { Scale } from "../scales.ts"
import { TREND_CATEGORIES } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/trend-relationship.ts"
import type { PropertySpec, Role } from "../model.ts"
import type { RecordSchema, ElementDecl, PointerRecord, Read, Undefined, StoredSchema, ScopeOrUndefined } from "../model.ts"
import type { Classified } from "../scope-classification.ts"
import type { BaselineDefinition } from "../baselines/baseline-1-1-1.ts"
import type { Completeness, InstanceLike, PinManifest, evaluateBaseline as EvaluateBaseline, includedCatalogIds as IncludedCatalogIds } from "../baselines/completeness.ts"
import type { ReportSkill } from "../report-skills/competitor-landscape.ts"
import type { REFUSALS as Refusals, Refusal as RefusalSchema } from "../effect/refusal.ts"

// The shapes the checker reads out of JSON files. They name the fields it looks at, not what a file holds:
// every field is optional, and the checker tests each one before it relies on it.
type CellJson = { readonly state?: string; readonly value?: unknown; readonly writer?: string; readonly at: string; readonly by?: string }
type CellsJson = Readonly<Record<string, CellJson | undefined>>
type KeyCellJson = { readonly state?: string; readonly value: string }   // a written key cell holds a string (C4)
type RecordJson = {
  [field: string]: unknown
  kind?: string; scope?: string; record?: string; path?: string; version?: unknown; previous_sha256?: unknown
  key?: Readonly<Record<string, KeyCellJson | undefined>>; properties?: CellsJson; review?: CellsJson; relationships?: CellsJson[]
  tenant?: unknown; process?: string; baseline?: number | null; state?: string; pins?: Readonly<Record<string, Readonly<Record<string, unknown>> | undefined>>
}
type InstanceJson = RecordJson & { record: string; path: string }   // a record file, with the fields the checker derives
type ManifestEntry = { readonly f: string; readonly label: string; readonly m: RecordJson }
type VersionsLockJson = Readonly<Record<string, Readonly<Record<string, { readonly latest?: unknown; readonly tip_sha256?: unknown } | undefined>> | undefined>>
type PinnedJson = { readonly judged_against_company_version?: unknown } | null | undefined
type IdJson = { readonly id?: unknown } | null | undefined
type TypeJson = { readonly kind?: string; readonly values?: readonly string[]; readonly of?: TypeJson; readonly fields?: Readonly<Record<string, TypeJson | undefined>> }
type PackageJson = { readonly name?: unknown; readonly private?: unknown; readonly exports?: Readonly<Record<string, unknown>>; readonly [section: string]: unknown }

const root = resolve(import.meta.dirname, "..")
const L3DIR = join(root, "functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment")
const L2DIR = join(root, "functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision")
const load = (p: string) => import(pathToFileURL(join(L3DIR, p)).href)
const loadL2 = (p: string) => import(pathToFileURL(join(L2DIR, p)).href)   // records belong to the L2 group that owns them
const { schemas, stored } = (await loadL2("records/index.ts")) as { schemas: readonly RecordSchema[]; stored: readonly StoredSchema[] }
const { classification, recordScopeOverrides, tenantPointsTo } = (await import(pathToFileURL(join(root, "scope-classification.ts")).href)) as {
  classification: Readonly<Record<string, Readonly<Record<string, Classified>>>>
  recordScopeOverrides: Readonly<Record<string, { scope: "catalog" | "tenant"; why: string }>>
  tenantPointsTo: Readonly<Record<string, string | Undefined | null>>
}
const { element: l3, children, platformWriterDecls, catalogWriterDecls } = (await load("element.ts")) as { element: { platformWriters: string[]; catalogWriters?: string[] }; children: readonly ElementDecl[]; platformWriterDecls: readonly ElementDecl[]; catalogWriterDecls: readonly ElementDecl[] }
const { pointers } = (await load("pointers.ts")) as { pointers: readonly PointerRecord[] }

// A logical record's properties as the elements, reads and the classification see them: its own properties, plus,
// for the company relationship, its entry properties named "relationships[].<name>".
type LogicalProp = { readonly spec: PropertySpec; readonly entry: boolean }
const entriesOf = (rid: string) => stored.find((x) => x.logical === rid && x.entrySpec)?.entrySpec
const logicalProps = (s: RecordSchema): Record<string, LogicalProp> => {
  const out: Record<string, LogicalProp> = {}
  for (const [n, p] of Object.entries(s.properties)) out[n] = { spec: p, entry: false }
  const en = entriesOf(s.id)
  if (en) for (const [n, p] of Object.entries(en.properties)) out[en.name + "." + n] = { spec: p, entry: true }
  return out
}
const fails: string[] = []
const notes: string[] = []
const fail = (check: string, msg: string) => fails.push(check + " " + msg)

// ---- C1 one writer or UNDEFINED
let propCount = 0
const byId = new Map<string, RecordSchema>()
for (const s of schemas) {
  if (byId.has(s.id)) fail("C1", "duplicate record " + s.id)
  byId.set(s.id, s)
  if (typeof s.keyedBy === "string" && !(s.keyedBy in s.properties)) fail("C1", s.id + ": keyedBy " + s.keyedBy + " is not a property")
  for (const [name, lp] of Object.entries(logicalProps(s))) {
    propCount++
    const w: unknown = lp.spec.writer
    if (lp.entry) {
      // C12: inside an entry the writer is given per role: exactly one writer for each role, or UNDEFINED
      if (isUndefined(w)) continue
      if (!isByRole(w)) {
        // a single writer for every role (e.g. anticipated_moves[], written by 1.1.1.2): still exactly one writer per cell
        if (!(typeof w === "string" && w.length > 0)) fail("C1", s.id + "#" + name + ": writer must be exactly one id, one writer per role, or UNDEFINED, got " + JSON.stringify(w))
        continue
      }
      const keys = Object.keys(w.byRole).sort()
      if (JSON.stringify(keys) !== JSON.stringify([...ROLES].sort())) fail("C12", s.id + "#" + name + ": byRole must name exactly the roles " + ROLES.join(", "))
      for (const r of ROLES) { const x: unknown = w.byRole[r]; if (!(typeof x === "string" && x.length > 0)) fail("C12", s.id + "#" + name + ": role " + r + " must have exactly one writer") }
      continue
    }
    if (isByCategory(w)) {
      // a trend relationship: one writer per trend category (C12-style check, see the trend category block below)
      const keys = Object.keys(w.byCategory).sort()
      if (JSON.stringify(keys) !== JSON.stringify([...TREND_CATEGORIES].sort())) fail("C1", s.id + "#" + name + ": byCategory must name exactly the categories " + TREND_CATEGORIES.join(", "))
      for (const k of TREND_CATEGORIES) { const x: unknown = w.byCategory[k]; if (!(typeof x === "string" && x.length > 0)) fail("C1", s.id + "#" + name + ": category " + k + " must have exactly one writer") }
      continue
    }
    const ok = (typeof w === "string" && w.length > 0) || isUndefined(w)
    if (!ok) fail("C1", s.id + "#" + name + ": writer must be exactly one id or UNDEFINED, got " + JSON.stringify(w))
  }
}

// ---- C2 writers are in 1.1.1
const els = [...children, ...platformWriterDecls, ...catalogWriterDecls]
const elById = new Map<string, ElementDecl>()
for (const e of els) { if (elById.has(e.id)) fail("C2", "duplicate element " + e.id); elById.set(e.id, e) }
const inside = new Set(children.map((e) => e.id))
for (const id of inside) if (!id.startsWith("1.1.1.")) fail("C2", "element " + id + " is not under 1.1.1")
const platform = new Set([...l3.platformWriters, ...(l3.catalogWriters ?? [])])
const declaredExternal = new Set<string>(externalWriters.map((w) => w.id))   // writer processes outside the pilot (external-writers.ts)
for (const id of platform) if (!elById.has(id)) fail("C2", "platform writer " + id + " has no declaration")
const platformProps: string[] = []
for (const s of schemas) {
  for (const [name, lp] of Object.entries(logicalProps(s))) {
    for (const w of writersOf(lp.spec.writer) as string[]) {
      if (inside.has(w as never)) continue
      if (platform.has(w as never)) { platformProps.push(s.id + "#" + name); continue }
      if (declaredExternal.has(w)) continue
      fail("C2", s.id + "#" + name + ": writer " + w + " is not an element of 1.1.1")
    }
  }
}
const ptrById = new Map<string, PointerRecord>(pointers.map((p) => [p.id, p]))
for (const p of pointers) if (byId.has(p.id)) fail("C2", "pointer " + p.id + " duplicates a schema")
// element.writes <-> property writers, both ways
for (const e of els) {
  for (const w of e.writes) {
    const s = byId.get(w.record)
    if (s) {
      if (isUndefined(w.properties)) { if (!s.propertiesUndefined) fail("C2", e.id + " writes " + w.record + " with UNDEFINED properties but the record lists them"); continue }
      for (const name of w.properties) {
        const lp = logicalProps(s)[name]
        if (!lp) fail("C2", e.id + " writes " + w.record + "#" + name + ", which does not exist")
        else if (lp.entry) {
          // role-dependent: the element must be the writer of this property for at least one role
          const ws = writersOf(lp.spec.writer) as string[]
          if (!ws.includes(e.id)) fail("C12", e.id + " writes " + w.record + "#" + name + " but no role gives it that property (role writers: " + JSON.stringify(lp.spec.writer) + ")")
        }
        else if (isByCategory(lp.spec.writer)) {
          if (!(writersOf(lp.spec.writer) as string[]).includes(e.id)) fail("C2", e.id + " writes " + w.record + "#" + name + " but no trend category gives it that property")
        }
        else if (lp.spec.writer !== e.id) fail("C2", e.id + " writes " + w.record + "#" + name + " but the schema's writer is " + JSON.stringify(lp.spec.writer))
      }
    } else {
      const ptr = ptrById.get(w.record)
      if (!ptr) { fail("C2", e.id + " writes unknown record " + w.record); continue }
      if (!isUndefined(w.properties) && Array.isArray(ptr.properties)) for (const name of w.properties) if (!ptr.properties.includes(name)) fail("C2", e.id + " writes " + w.record + "#" + name + ", not a known property of the pointer")
    }
  }
}
for (const s of schemas) for (const [name, lp] of Object.entries(logicalProps(s))) {
  for (const wr of writersOf(lp.spec.writer) as string[]) {
    if (declaredExternal.has(wr)) continue   // no element declaration: outside the pilot
    const e = elById.get(wr)
    const covered = e?.writes.some((w) => w.record === s.id && !isUndefined(w.properties) && w.properties.includes(name))
    if (!covered) fail(lp.entry ? "C12" : "C2", s.id + "#" + name + " names writer " + wr + " whose element.ts does not list it")
  }
}

// ---- C3 reads point at existing properties
let reads = 0, coarse = 0, earlier = 0, fixed = 0, pending = 0, docOnly = 0, undefTargetReads = 0
const checkRead = (e: ElementDecl, r: Read, label: string) => {
  const s = byId.get(r.record)
  const ptr = ptrById.get(r.record)
  if (!s && !ptr) { fail("C3", e.id + " " + label + " " + r.record + ": record does not exist"); return }
  const known: readonly string[] | "*" | Undefined = s ? Object.keys(logicalProps(s)) : ptr!.properties
  if (r.properties === "*") {
    if (isUndefined(known) || (Array.isArray(known) && known.length === 0)) undefTargetReads++
    return
  }
  if (known === "*" || isUndefined(known)) { fail("C3", e.id + " " + label + " " + r.record + "#" + r.properties.join(",") + ": the record lists no properties to check against"); return }
  for (const name of r.properties) if (!known.includes(name)) fail("C3", e.id + " " + label + " " + r.record + "#" + name + ": no such property")
}
for (const e of els) {
  for (const r of e.reads) { reads++; if (r.coarse) coarse++; if (r.version === "earlier") earlier++; if (r.fix) fixed++; if (r.pending) pending++; checkRead(e, r, "reads") }
  for (const r of e.docOnlyReads ?? []) { docOnly++; checkRead(e, r, "doc-only read") }
}

// ---- UNDEFINED markers in the schema, by gap id
const markers = new Map<string, number>()
const walk = (x: unknown) => {
  if (isUndefined(x)) markers.set(x.gap, (markers.get(x.gap) ?? 0) + 1)
  if (typeof x === "object" && x !== null) for (const v of Object.values(x)) walk(v)
}
walk(schemas); walk(stored.map((x) => x.entrySpec)); walk(els); walk(pointers)

// ---- C4 instances
// ---- C5 every property has exactly one scope, or is UNDEFINED
const scopeGaps = new Map<string, number>()
let nCat = 0, nTen = 0, nUnd = 0
const scopeOf = (rid: string, name: string): ScopeOrUndefined | undefined => classification[rid]?.[name]?.scope
for (const sch of schemas) {
  const cls = classification[sch.id]
  if (!cls) { fail("C5", sch.id + " has no entry in the classification list"); continue }
  for (const name of Object.keys(logicalProps(sch))) {
    const e = cls[name]
    if (!e) { fail("C5", sch.id + "#" + name + ": no scope in the classification list"); continue }
    const sc: unknown = e.scope
    if (sc === "catalog") nCat++
    else if (sc === "tenant") nTen++
    else if (isUndefined(sc)) { nUnd++; scopeGaps.set(sc.gap, (scopeGaps.get(sc.gap) ?? 0) + 1) }
    else fail("C5", sch.id + "#" + name + ": scope must be exactly catalog, tenant or UNDEFINED, got " + JSON.stringify(sc))
    if (typeof e.why !== "string" || e.why.length === 0) fail("C5", sch.id + "#" + name + ": the classification has no reason")
  }
  for (const name of Object.keys(cls)) if (!(name in logicalProps(sch))) fail("C5", sch.id + "#" + name + ": classified, but the schema has no such property")
}
for (const rid of Object.keys(classification)) if (!schemas.some((x) => x.id === rid)) fail("C5", rid + " is classified but is not a record")

// ---- C6 tenant records point at a catalog record; the stored split matches the classification
const storedById = new Map(stored.map((x) => [x.id, x]))
const tenantGaps: string[] = []
for (const st of stored) {
  const logical = schemas.find((x) => x.id === st.logical)
  if (!logical) { fail("C6", st.id + ": logical record " + st.logical + " does not exist"); continue }
  for (const [name] of Object.entries(st.properties)) {
    const sc = scopeOf(st.logical, name)
    if (sc !== st.scope) fail("C7", st.id + "#" + name + " is in a " + st.scope + " record but the classification says " + (isUndefined(sc) ? "UNDEFINED" : String(sc)))
  }
  if (st.entrySpec) for (const n of Object.keys(st.entrySpec.properties)) {
    const nm = st.entrySpec.name + "." + n
    if (scopeOf(st.logical, nm) !== "tenant" || st.scope !== "tenant") fail("C7", st.id + "#" + nm + " is an entry property but is not classified tenant in a tenant record")
  }
  const want = Object.keys(logical.properties).filter((n) => scopeOf(st.logical, n) === st.scope)
  for (const n of want) if (!(n in st.properties)) fail("C7", st.id + " is missing " + n + ", which the classification puts in " + st.scope)
  if (st.scope === "tenant") {
    const t = st.pointsTo
    const wantKey = t === null ? ["tenant"] : ["tenant", TENANT_POINTER_FIELD[st.logical] ?? "catalogId"]
    if (st.key.kind !== "tenant" || JSON.stringify(st.key.fields) !== JSON.stringify(wantKey)) fail("C6", st.id + ": a tenant record is keyed by " + JSON.stringify(wantKey) + (t === null ? " (venture-wide, no catalog pointer)" : ""))
    if (t === null) { /* venture-wide: no catalog pointer (T05 closed) */ }
    else if (t === undefined) fail("C6", st.id + ": no pointer to a catalog record")
    else if (isUndefined(t)) tenantGaps.push(st.id + " (" + t.gap + ")")
    else { const tgt = storedById.get(t); if (!tgt) fail("C6", st.id + ": points at " + t + ", which is not a stored record"); else if (tgt.scope !== "catalog") fail("C6", st.id + ": points at " + t + ", which is not a catalog record") }
  } else if (st.pointsTo !== undefined) fail("C6", st.id + ": a catalog record has no pointer to a catalog record")
}
// every classified property is in exactly one stored record
for (const sch of schemas) for (const name of Object.keys(logicalProps(sch))) {
  const sc = scopeOf(sch.id, name)
  if (sc !== "catalog" && sc !== "tenant") continue
  const holders = stored.filter((x) => x.logical === sch.id && (name in x.properties || (x.entrySpec !== undefined && name.startsWith(x.entrySpec.name + ".") && name.slice(x.entrySpec.name.length + 1) in x.entrySpec.properties)))
  if (holders.length !== 1) fail("C7", sch.id + "#" + name + " is in " + holders.length + " stored records, expected 1")
}

// ---- C4 instances
const storedByInst = storedById
let instances = 0
const listJson = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f)) : [])
// The customer's venture tree (deliverable) and our internal catalog.
const scaffoldRoot = resolve(root, "..")
const ventureRoot = join(scaffoldRoot, "venture")
const catalogRoot = join(root, "catalog")
const allFiles = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "node_modules" ? [] : allFiles(join(dir, e.name))) : [join(dir, e.name)])) : [])
// decision 7a: a _folder is committed but never read by the checker (nor by proxy.ts or the renderers)
const inIgnoredFolder = (base: string, f: string) => f.slice(base.length + 1).split("/").slice(0, -1).some((x) => x.startsWith("_"))
const ventureFilesAll = allFiles(ventureRoot), catalogFilesAll = allFiles(catalogRoot)
const ventureFiles = ventureFilesAll.filter((f) => !inIgnoredFolder(ventureRoot, f))
const catalogFiles = catalogFilesAll.filter((f) => !inIgnoredFolder(catalogRoot, f))
const tenantSegs = (f: string) => f.slice(ventureRoot.length + 1).split("/").slice(1)   // path below venture/<tenant>/
const isPublic = (f: string) => f.startsWith(ventureRoot + "/") && tenantSegs(f)[0] === PUBLIC_FOLDER
const isRootPackageFile = (f: string) => f.startsWith(ventureRoot + "/") && tenantSegs(f).length === 1 && tenantSegs(f)[0]! in ROOT_FILES
const treeFiles = [...ventureFiles, ...catalogFiles]
const labelOf = (f: string) => f.slice(scaffoldRoot.length + 1)
const LOCK = join(catalogRoot, "versions.lock.json")
const baseOf = (f: string) => f.split("/").pop()!
const isSealedLock = (f: string) => baseOf(f) === "sealed.lock.json"          // reserved name: one per L2 folder
const jsonOf = new Map<string, RecordJson>()                                          // every JSON file, parsed once; the record states its own kind (answer R3)
const isRecordJson = (f: string) => f.endsWith(".json") && !isPublic(f) && !isRootPackageFile(f)
for (const f of treeFiles.filter(isRecordJson)) { try { jsonOf.set(f, JSON.parse(readFileSync(f, "utf8"))) } catch { /* reported by C4 */ } }
// decision 17: template.ts replaces _empty.json. Each template is run; the record it builds is checked like any empty instance (C28).
const templateBuilt = new Map<string, RecordJson>()
for (const f of treeFiles.filter((x) => baseOf(x) === "template.ts")) {
  try {
    const t = ((await import(pathToFileURL(f).href)) as { default: { kind: string; build: Effect.Effect<unknown, unknown> } }).default
    const ex = await Effect.runPromiseExit(t.build)
    if (Exit.isSuccess(ex)) { templateBuilt.set(f, ex.value as RecordJson); jsonOf.set(f, ex.value as RecordJson) }
    else fail("C28", labelOf(f) + ": the template does not build a record that decodes with the Schema of kind " + t.kind)
  } catch (e) { fail("C28", labelOf(f) + ": the template does not load: " + String(e).split("\n")[0]!.slice(0, 200)) }
}
const readText = (f: string): string => (templateBuilt.has(f) ? JSON.stringify(templateBuilt.get(f)) : readFileSync(f, "utf8"))
const recOf = (d: RecordJson | undefined) => String(d?.kind ?? "") + "." + String(d?.scope ?? "")   // the stored record id of a file: its kind in its scope
const isManifestFile = (f: string) => !isSealedLock(f) && jsonOf.get(f)?.kind === "baseline"   // found by kind, not by folder
const files = treeFiles.filter((f) => (isRecordJson(f) || templateBuilt.has(f)) && f !== LOCK && !isSealedLock(f) && !isManifestFile(f)).sort()   // baseline pin manifests are checked by C17/C18
// an instance is "empty" when a template.ts built it, or it is a single-instance tenant record file that is all unwritten
// venture-wide tenant records (no catalog pointer) are one file each, <slug>.json; it is "empty" when its tenant key is unwritten
const ventureWide = new Set(stored.filter((x) => x.scope === "tenant" && x.pointsTo === null).map((x) => x.id))
const isEmptyFile = (f: string) => {
  if (baseOf(f) === "template.ts") return true   // the record a template builds is the empty instance of its kind
  const d = jsonOf.get(f)
  return d !== undefined && ventureWide.has(recOf(d)) && d.key?.tenant?.state === "unwritten"   // by kind, not by file name
}
const isoOk = (t: unknown) => typeof t === "string" && !Number.isNaN(Date.parse(t)) && /^\d{4}-\d{2}-\d{2}T/.test(t)
const catalogIds = new Map<string, Set<string>>()   // catalog stored id -> written ids
const parsed: { f: string; label: string; inst: InstanceJson }[] = []
for (const f of files) {
  instances++
  const label = labelOf(f)
  const text = readText(f)
  if (/UNDEFINED/.test(text)) fail("C4", label + ": contains the word UNDEFINED")
  let inst: InstanceJson
  try { inst = JSON.parse(text) } catch { fail("C4", label + ": not JSON"); continue }
  const hasUndefKey = (x: unknown): boolean => typeof x === "object" && x !== null && (("undefined" in (x as object)) || Object.values(x).some(hasUndefKey))
  if (hasUndefKey(inst)) fail("C4", label + ": contains an undefined marker object")
  if ("record" in inst) fail("C4", label + ": a record file declares its kind (\"kind\"), not \"record\"")
  if (typeof inst.kind !== "string" || inst.kind === "") fail("C4", label + ": a record file declares its kind")
  inst.record = recOf(inst)   // the stored record id, derived: kind + scope
  parsed.push({ f, label, inst })
  const s = storedByInst.get(inst.record)
  if (s && s.scope === "catalog" && inst.key?.id?.state === "written") {
    if (!catalogIds.has(s.id)) catalogIds.set(s.id, new Set())
    catalogIds.get(s.id)!.add(inst.key.id.value)
  }
}
for (const { f, label, inst } of parsed) {
  const s = storedByInst.get(inst.record)
  if (!s) { fail("C4", label + ": record " + inst.record + " has no stored schema"); continue }
  if (inst.scope !== s.scope) fail("C7", label + ": instance scope " + JSON.stringify(inst.scope) + " is not the record's scope " + s.scope)
  // key
  const keyNames: readonly string[] = s.scope === "catalog" ? ["id"] : s.key.kind === "tenant" ? s.key.fields : []
  const haveKey = Object.keys(inst.key ?? {})
  for (const k of keyNames) if (!haveKey.includes(k)) fail("C6", label + ": key part " + k + " is missing")
  for (const k of haveKey) if (!keyNames.includes(k)) fail("C6", label + ": key part " + k + " does not belong to a " + s.scope + " record")
  for (const k of haveKey) {
    const c = inst.key![k]
    if (c?.state === "unwritten") { if (Object.keys(c).length !== 1) fail("C4", label + ": unwritten key " + k + " carries more than state") }
    else if (c?.state === "written") { if (typeof c.value !== "string" || c.value.length === 0) fail("C4", label + ": key " + k + " must be a non-empty string") }
    else fail("C4", label + ": key " + k + " must be unwritten or written")
  }
  if (isEmptyFile(f)) for (const k of haveKey) if (inst.key?.[k]?.state !== "unwritten") fail("C4", label + ": key " + k + " of an empty instance must be unwritten")
  // tenant pointer: a written catalogId must name a catalog entity that exists
  const ptrField = s.key.kind === "tenant" ? s.key.fields[1] : undefined
  if (s.scope === "tenant" && ptrField !== undefined && inst.key?.[ptrField]?.state === "written") {
    const t = s.pointsTo
    if (t === undefined || t === null || isUndefined(t)) fail("C6", label + ": names catalog id " + inst.key[ptrField].value + " but the record has no valid catalog target")
    else if (!(catalogIds.get(t)?.has(inst.key[ptrField].value))) fail("C6", label + ": " + ptrField + " " + inst.key[ptrField].value + " is not a catalog entity in " + t)
  }
  const names = Object.keys(s.properties)
  const have = Object.keys(inst.properties ?? {})
  for (const n of names) if (!have.includes(n)) fail("C4", label + ": property " + n + " is missing")
  for (const n of have) {
    if (!names.includes(n)) {
      const logical = schemas.find((x) => x.id === s.logical)
      const sc = logical ? scopeOf(s.logical, n) : undefined
      if (logical && n in logical.properties) fail("C7", label + ": property " + n + " is " + (isUndefined(sc) ? "of UNDEFINED scope" : "a " + String(sc) + " property") + " and cannot be in a " + s.scope + " instance")
      else if (s.scope === "catalog" && stored.some((x) => x.entrySpec && n in x.entrySpec.properties && x.pointsTo === s.id)) fail("C7", label + ": property " + n + " is a tenant property (it sits in a relationships[] entry) and cannot be in a catalog instance")
      else if (s.scope === "tenant" && typeof s.pointsTo === "string" && [...storedByInst.values()].some((x) => x.id === s.pointsTo && n in x.properties)) fail("C7", label + ": property " + n + " is a catalog property of " + s.pointsTo + " and cannot be copied into a " + s.scope + " instance")
      else fail("C4", label + ": property " + n + " is not in the schema")
    }
  }
  const latest = new Map<string, number>()
  for (const n of names) {
    const c = inst.properties?.[n]; const spec = s.properties[n]!
    if (!c) continue
    if (c.state === "unwritten") { if (Object.keys(c).length !== 1) fail("C4", label + "#" + n + ": an unwritten cell carries more than state"); continue }
    if (c.state !== "written") { fail("C4", label + "#" + n + ": state must be unwritten or written, got " + JSON.stringify(c.state)); continue }
    if (JSON.stringify(Object.keys(c).sort()) !== JSON.stringify(["at", "state", "value", "writer"])) fail("C4", label + "#" + n + ": a written cell has exactly state, value, writer, at")
    if (isOpen(spec)) fail("C4", label + "#" + n + ": written, but the schema has UNDEFINED for its writer or type")
    if (isByCategory(spec.writer)) { /* checked against the pinned trend's category in the C15 block */ }
    else if (c.writer !== spec.writer) fail("C4", label + "#" + n + ": cell writer " + c.writer + " is not the schema's writer " + JSON.stringify(spec.writer))
    if (!isoOk(c.at)) fail("C4", label + "#" + n + ": at is not an ISO date-time")
    if (c.value === null) { if (!spec.none) fail("C4", label + "#" + n + ": NULL is not allowed for this property") }
    else { const e = conforms(c.value, spec.type); if (e) fail(e.includes("sensitive field") ? "C31" : "C4", label + "#" + n + ": " + e) }
    if (typeof c.writer === "string") latest.set(c.writer, Math.max(latest.get(c.writer) ?? 0, Date.parse(c.at)))
  }
  // ---- C12 entries of a company relationship
  const entryWriters = new Set<string>()
  if (s.entrySpec) {
    const en = s.entrySpec
    if (!Array.isArray(inst.relationships)) fail("C12", label + ": " + en.name + " is missing (an empty list when nothing is tracked)")
    const seen = new Set<string>()
    const ents: CellsJson[] = Array.isArray(inst.relationships) ? inst.relationships : []
    for (let i = 0; i < ents.length; i++) {
      const ent = ents[i]
      const at = label + "#" + en.name + "[" + i + "]"
      if (typeof ent !== "object" || ent === null || Array.isArray(ent)) { fail("C12", at + ": an entry is an object of cells"); continue }
      for (const k of Object.keys(ent)) if (!(k in en.properties)) fail("C12", at + "." + k + ": not a property of an entry")
      for (const k of Object.keys(en.properties)) if (!(k in ent)) fail("C12", at + "." + k + ": missing")
      // the role picks the writer of every cell in the entry, so it must be written
      const rc = ent[en.roleField]
      let role: Role | null = null
      if (rc?.state === "written" && (en.roles as readonly string[]).includes(rc.value as string)) role = rc.value as Role
      else fail("C12", at + "." + en.roleField + ": an entry needs a written role (" + en.roles.join(" | ") + ")")
      // key (product, company): against must be written, and unique within the record
      const ac = ent["against"]
      if (ac?.state !== "written" || typeof ac.value !== "string") fail("C12", at + ".against: an entry is keyed by (product, company), so against must be written")
      else if (seen.has(ac.value)) fail("C12", at + ".against: " + ac.value + " already has an entry for this company; one entry per (product, company)")
      else seen.add(ac.value)
      for (const [n, spec] of Object.entries(en.properties)) {
        const c = ent[n]; if (!c) continue
        const want = writerFor(spec.writer, role)
        if (c.state === "unwritten") { if (Object.keys(c).length !== 1) fail("C4", at + "." + n + ": an unwritten cell carries more than state"); continue }
        if (c.state !== "written") { fail("C4", at + "." + n + ": state must be unwritten or written, got " + JSON.stringify(c.state)); continue }
        if (JSON.stringify(Object.keys(c).sort()) !== JSON.stringify(["at", "state", "value", "writer"])) fail("C4", at + "." + n + ": a written cell has exactly state, value, writer, at")
        if (isOpen(spec)) fail("C4", at + "." + n + ": written, but the schema has UNDEFINED for its writer or type")
        if (role !== null && c.writer !== want) fail("C12", at + "." + n + ": cell writer " + c.writer + " does not match the writer of a " + role + "-role entry, " + JSON.stringify(want))
        if (!isoOk(c.at)) fail("C4", at + "." + n + ": at is not an ISO date-time")
        if (c.value === null) { if (!spec.none) fail("C4", at + "." + n + ": NULL is not allowed for this property") }
        else { const e = conforms(c.value, spec.type); if (e) fail(e.includes("sensitive field") ? "C31" : "C4", at + "." + n + ": " + e) }
        if (typeof c.writer === "string") { entryWriters.add(c.writer); latest.set(c.writer, Math.max(latest.get(c.writer) ?? 0, Date.parse(c.at))) }
      }
    }
  } else if (inst.relationships !== undefined) fail("C12", label + ": has entries, but its record has none")
  const writersOfRecord = new Set([...(Object.values(s.properties).flatMap((p) => writersOf(p.writer)) as string[]), ...entryWriters])
  for (const [w, r] of Object.entries(inst.review ?? {}) as [string, CellJson][]) {
    if (!writersOfRecord.has(w)) fail("C4", label + ": review entry for " + w + ", which writes nothing in this record")
    if (!latest.has(w)) fail("C4", label + ": review entry for " + w + " but it has written nothing")
    if (r.state === "approved") {
      if (!isoOk(r.at) || typeof r.by !== "string") fail("C4", label + ": approved review of " + w + " needs by and at")
      else if (latest.has(w) && Date.parse(r.at) < latest.get(w)!) fail("C4", label + ": review of " + w + " is approved before its latest write; a rewrite must reset it to draft")
    } else if (r.state !== "draft") fail("C4", label + ": review state of " + w + " must be draft or approved")
  }
  if (isEmptyFile(f)) {
    for (const n of names) if (inst.properties?.[n]?.state !== "unwritten") fail("C4", label + "#" + n + ": an empty instance must be all unwritten")
    if (Object.keys(inst.review ?? {}).length) fail("C4", label + ": an empty instance has no review entries")
    if (s.entrySpec && Array.isArray(inst.relationships) && inst.relationships.length) fail("C4", label + ": an empty instance has no relationship entries")
  }
}
const emptyRecords = new Set(files.filter(isEmptyFile).map((f) => { try { return recOf(JSON.parse(readText(f))) } catch { return "" } }))
// a venture-wide record is one file per venture; written, it is its own scaffolding (no separate _empty file)
const recordsWithFile = new Set(parsed.map((x) => x.inst.record))
for (const s of stored) if (!emptyRecords.has(s.id) && !(ventureWide.has(s.id) && recordsWithFile.has(s.id))) fail("C28", "no template.ts builds an empty " + s.id)
// placement: tenant instances under venture/, catalog instances under engine/catalog/
for (const f of files) {
  let rec = ""; try { rec = recOf(JSON.parse(readText(f))) } catch { continue }
  if (rec.endsWith(".tenant") && !f.startsWith(ventureRoot + "/")) fail("C8", labelOf(f) + ": a tenant instance is outside venture/")
  if (rec.endsWith(".catalog") && !f.startsWith(catalogRoot + "/")) fail("C11", labelOf(f) + ": a catalog instance is outside engine/catalog/")
}
// a keyed instance with a written entity id is named by that entity slug
for (const f of files) {
  let d: RecordJson; try { d = JSON.parse(readText(f)) } catch { continue }
  const stK = storedByInst.get(recOf(d))
  const pf = d.scope === "tenant" ? (stK?.key.kind === "tenant" ? stK.key.fields[1] : undefined) : "id"
  const idKey = pf === undefined ? undefined : d.key?.[pf]
  if (baseOf(f) === "template.ts") continue
  let base = f.split("/").pop()!.replace(/\.json$/, "")
  // a versioned catalog company: engine/catalog/companies/<id>/v<N>.json, named by its folder
  if (VERSIONED_CATALOG.some((v) => v.record === recOf(d)) && /^v\d+$/.test(base)) base = f.split("/").slice(-2, -1)[0]!
  if (idKey?.state === "written" && base !== idKey.value) fail("C8", labelOf(f) + ": named " + base + " but its entity id is " + idKey.value)
  // a venture-wide record (keyed by tenant alone) is named by its kind, or by its reserved name (venture.json)
  else if (pf === undefined && stK?.scope === "tenant" && !base.startsWith("_empty") && base !== d.kind && !(VENTURE_ROOT_FILES[base + ".json"] === d.kind)) fail("C8", labelOf(f) + ": a venture-wide " + d.kind + " record is named " + d.kind + ".json (or its reserved name), not " + base + ".json")
}

// ---- C8 the venture tree holds records (.json), READMEs, the reserved code files (C26) and root package files; public/ holds
// rendered reports (C34). Any other code file, or any other .md, fails. Files in _folders are not read (C29).
if (!existsSync(ventureRoot)) fail("C8", "venture/ does not exist")
const CODE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|py|sh|bash|rb|pl|go|rs|java|c|cpp|h|php|lua|sql)$/i
for (const f of ventureFiles) {
  const rel = labelOf(f)
  const base = rel.split("/").pop()!
  const ext = base.includes(".") ? base.slice(base.lastIndexOf(".")).toLowerCase() : ""
  if (isPublic(f) || isRootPackageFile(f) || (tenantSegs(f).length === 1 && base.startsWith(".env"))) continue
  if (base in RESERVED_CODE_FILES) continue
  if (CODE_EXT.test(base)) { fail("C8", rel + ": code file that is not a reserved file name; the venture holds only reserved code files (" + Object.keys(RESERVED_CODE_FILES).join(", ") + ")"); continue }
  if (ext === ".json") continue
  if (ext === ".md") { if (base !== "README.md") fail("C8", rel + ": .md files other than README.md are not allowed in the venture tree (outside a _folder)"); continue }
  fail("C8", rel + ": only .json records, README.md and reserved code files are allowed here; rendered documents go to public/")
}

// ---- C9 report skills: every field a report skill reads exists in the stored schema
const skillsDir = join(root, "report-skills")
const skillFiles = existsSync(skillsDir) ? readdirSync(skillsDir).filter((f) => f.endsWith(".ts")).sort() : []
let skillReads = 0
for (const sf of skillFiles) {
  const mod = (await import(pathToFileURL(join(skillsDir, sf)).href)) as { reportSkill?: ReportSkill }
  const sk = mod.reportSkill
  if (!sk) { fail("C9", sf + ": does not export reportSkill"); continue }
  if (sk.approvedOnly !== true) fail("C9", sf + ": approvedOnly must be true")
  if (!Array.isArray(sk.sections) || sk.sections.length === 0) fail("C9", sf + ": no sections")
  if (!(typeof sk.formatSuggestion === "string" || isUndefined(sk.formatSuggestion))) fail("C9", sf + ": formatSuggestion must be a suggestion or UNDEFINED")
  for (const r of sk.reads ?? []) {
    skillReads++
    const st = stored.find((x) => x.id === r.record)
    if (!st) { fail("C9", sf + ": reads " + r.record + ", which is not a stored record"); continue }
    if (r.fields === "*") continue
    for (const fld of r.fields) {
      const inEntries = st.entrySpec !== undefined && fld.startsWith(st.entrySpec.name + ".") && fld.slice(st.entrySpec.name.length + 1) in st.entrySpec.properties
      if (!(fld in st.properties) && !inEntries) fail("C9", sf + ": reads " + r.record + "#" + fld + ", which does not exist in that record")
    }
  }
}
console.log("report skills " + skillFiles.length + ", reads checked " + skillReads)

// ---- C10 baselines: standard reports read only records in their baseline; every essential record exists as a stored record schema
const baseDir = join(root, "baselines")
const { baselines } = (await import(pathToFileURL(join(baseDir, "baseline-1-1-1.ts")).href)) as { baselines: readonly BaselineDefinition[] }
const { evaluateBaseline, includedCatalogIds } = (await import(pathToFileURL(join(baseDir, "completeness.ts")).href)) as { evaluateBaseline: typeof EvaluateBaseline; includedCatalogIds: typeof IncludedCatalogIds }
const skills = new Map<string, ReportSkill>()
for (const sf of skillFiles) { const m = (await import(pathToFileURL(join(skillsDir, sf)).href)) as { reportSkill?: ReportSkill }; if (m.reportSkill) skills.set(m.reportSkill.id, m.reportSkill) }
for (const b of baselines) {
  const inBaseline = new Set<string>(b.essential.map((e) => e.record))   // undecided records are not in the baseline until decided
  for (const e of b.essential) if (!stored.some((x) => x.id === e.record)) fail("C10", "baseline " + b.process + ": essential record " + e.record + " has no stored record schema")
  if (b.standardReports.length < 1 || b.standardReports.length > 2) fail("C10", "baseline " + b.process + ": a baseline has one or two standard reports")
  for (const id of b.standardReports) {
    const sk = skills.get(id)
    if (!sk) { fail("C10", "baseline " + b.process + ": standard report " + id + " has no skill"); continue }
    if (sk.standard !== true || sk.baseline !== b.process) fail("C10", "standard report " + id + " is not marked standard for baseline " + b.process)
    for (const r of sk.reads) if (!inBaseline.has(r.record)) fail("C10", "standard report " + id + " reads " + r.record + ", which is not in baseline " + b.process)
  }
}
for (const [id, sk] of skills) if (sk.standard === true && !baselines.some((b) => b.standardReports.includes(id))) fail("C10", "skill " + id + " is marked standard but no baseline lists it")

// ---- C11 the venture tree holds no catalog instance; the 13 L1 folders and the fixed L2 folders exist with READMEs
// ---- C25 ownership comes from the fixed folders (answers R1, R3, R4): a record sits at the venture root under a reserved name
//          (owner "venture"), or anywhere below the L2 folder of its owner. Depth and folder names below L2 are not checked.
for (const f of ventureFiles.filter((x) => x.endsWith(".json"))) {
  const d = jsonOf.get(f); if (!d) continue
  if (d.scope === "catalog" || recOf(d).endsWith(".catalog")) fail("C11", labelOf(f) + ": a catalog instance is in the venture tree")
}
const L1_NAMES = L1_FOLDERS.map((x) => x.folder)
const ventureDirs = existsSync(ventureRoot) ? readdirSync(ventureRoot, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : []
const dirsOf = (d: string) => readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
for (const v of ventureDirs) {
  if (!existsSync(join(ventureRoot, v, "README.md"))) fail("C11", "venture/" + v + "/README.md is missing")
  const subs = dirsOf(join(ventureRoot, v))
  // decision 9: L1 and L2 folders are optional; one that exists without README.md is "not built yet" (C33)
  for (const fn of subs) if (!fn.startsWith("_") && fn !== PUBLIC_FOLDER && fn !== "node_modules" && !L1_NAMES.includes(fn)) fail("C11", "venture/" + v + "/" + fn + "/ is not one of the 13 L1 folders")
}
if (ventureDirs.length === 0) fail("C11", "venture/ has no venture folder")
if (existsSync(join(scaffoldRoot, "tree"))) fail("C11", "tree/ still exists")

const ownerOfKind = (rec: string): string | null => { const st = storedById.get(rec); const o = st ? byId.get(st.logical)?.owner : undefined; return typeof o === "string" ? o : null }
let placed = 0
for (const f of ventureFiles) {
  const rel = f.slice(ventureRoot.length + 1).split("/")
  if (rel.length === 1 && rel[0] === "README.md") continue   // the ventures folder's own README, beside the tenant folders
  const segs = rel.slice(1)                       // below venture/<tenant>/
  const name = segs[segs.length - 1]!
  const label = labelOf(f)
  if (segs.length === 1) {                        // the venture root
    if (name === "README.md" || name in RESERVED_CODE_FILES || name in ROOT_FILES || name.startsWith(".env")) continue   // C26, C30, C32
    if (!name.endsWith(".json") || !(name in VENTURE_ROOT_FILES)) { fail("C25", label + ": only README.md and the reserved record files (" + Object.keys(VENTURE_ROOT_FILES).join(", ") + ") may sit at the venture root"); continue }
    const d = jsonOf.get(f); placed++
    if (d?.kind !== VENTURE_ROOT_FILES[name]) fail("C25", label + ": the reserved file " + name + " holds kind " + VENTURE_ROOT_FILES[name] + ", not " + JSON.stringify(d?.kind))
    else if (ownerOfKind(recOf(d)) !== VENTURE) fail("C25", label + ": kind " + d!.kind + " is not owned by the venture")
    continue
  }
  if (segs[0] === PUBLIC_FOLDER) continue           // C34
  if (segs.length === 2) { if (name !== "README.md" && !(name in RESERVED_CODE_FILES)) fail("C25", label + ": a file directly in an L1 folder; records sit below an L2 folder"); continue }
  const l2f = (L2_FOLDERS[segs[0]!] ?? []).find((x) => x.folder === segs[1])
  if (!l2f) { fail("C25", label + ": " + segs[1] + " is not a fixed L2 folder of " + segs[0]); continue }
  if (name === "README.md" || !name.endsWith(".json")) continue
  const d = jsonOf.get(f); if (!d) continue
  placed++
  if (name === "venture.json") { fail("C25", label + ": venture.json is reserved for the venture root"); continue }
  if (name === "sealed.lock.json") { if (segs.length !== 3) fail("C25", label + ": sealed.lock.json sits at an L2 folder root"); continue }
  if (d.kind === "baseline") { if (typeof d.process !== "string" || !d.process.startsWith(l2f.id + ".")) fail("C25", label + ": baseline of process " + JSON.stringify(d.process) + " is owned by the L2 of that process, not " + l2f.id); continue }
  const o = ownerOfKind(recOf(d))
  if (o === null) continue                         // an unknown kind is reported by C4
  if (o !== l2f.id) fail("C25", label + ": kind " + d.kind + " is owned by " + o + ", but the file sits under " + segs[0] + "/" + segs[1] + " (L2 " + l2f.id + ")")
}

// ---- C13 catalog writer: every property of a versioned catalog entity is written only by naive.catalog-writer
const CATALOG_WRITER = "naive.catalog-writer"
const versionedLogical = new Set<string>(VERSIONED_CATALOG.map((v) => v.logical))
for (const v of VERSIONED_CATALOG) {
  const sch = schemas.find((x) => x.id === v.logical)
  if (!sch) { fail("C13", v.logical + ": no schema"); continue }
  for (const [n, p] of Object.entries(sch.properties)) if (p.writer !== CATALOG_WRITER) fail("C13", v.logical + "#" + n + ": catalog property writer is " + JSON.stringify(p.writer) + ", not " + CATALOG_WRITER)
}
for (const e of children) for (const w of e.writes) if (versionedLogical.has(w.record)) fail("C13", e.id + " writes " + w.record + "; the customer's 1.1.1 activities only read the catalog")

// ---- C14 catalog versions are append-only: v1..vN consecutive, hash chain intact, lock anchors the tip (every versioned entity type)
const sha256 = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex")
let lock: VersionsLockJson | null = null
if (!existsSync(LOCK)) fail("C14", "engine/catalog/versions.lock.json is missing")
else { try { lock = JSON.parse(readFileSync(LOCK, "utf8")) } catch { fail("C14", "engine/catalog/versions.lock.json is not JSON") } }
const versionsByRecord = new Map<string, Map<string, Map<number, string>>>()   // stored catalog record -> entity id -> version -> file
let versionCount = 0
const versionSummary: string[] = []
for (const vc of VERSIONED_CATALOG) {
  const dir = join(catalogRoot, vc.dir)
  const versionsOf = new Map<string, Map<number, string>>()
  versionsByRecord.set(vc.record, versionsOf)
  for (const f of catalogFiles.filter((x) => x.startsWith(dir + "/") && x.endsWith(".json"))) {
    const rel = f.slice(dir.length + 1).split("/")
    if (rel.length === 1) { if (!rel[0]!.startsWith("_empty")) fail("C14", labelOf(f) + ": a catalog " + vc.dir.slice(0, -1) + " is stored as versions, " + vc.dir + "/<id>/v<N>.json"); continue }
    const m = /^v(\d+)\.json$/.exec(rel[1]!)
    if (rel.length !== 2 || !m) { fail("C14", labelOf(f) + ": unexpected file in a " + vc.dir + " version folder"); continue }
    const id = rel[0]!
    if (!versionsOf.has(id)) versionsOf.set(id, new Map())
    versionsOf.get(id)!.set(Number(m[1]), f)
  }
  let count = 0
  for (const [id, vs] of versionsOf) {
    const ns = [...vs.keys()].sort((a, b) => a - b)
    count += ns.length
    ns.forEach((n, i) => { if (n !== i + 1) fail("C14", "engine/catalog/" + vc.dir + "/" + id + ": versions must be v1..vN with no gaps, found v" + ns.join(", v")) })
    for (const n of ns) {
      let d: RecordJson; try { d = JSON.parse(readFileSync(vs.get(n)!, "utf8")) } catch { continue }
      if (recOf(d) !== vc.record) fail("C14", labelOf(vs.get(n)!) + ": not a " + vc.record + " record")
      if (d.version !== n) fail("C14", labelOf(vs.get(n)!) + ": version field " + JSON.stringify(d.version) + " is not " + n)
      if (n === 1) { if (d.previous_sha256 !== null) fail("C14", labelOf(vs.get(n)!) + ": v1 has previous_sha256 null") }
      else if (vs.has(n - 1)) {
        const want = sha256(vs.get(n - 1)!)
        if (d.previous_sha256 !== want) fail("C14", "engine/catalog/" + vc.dir + "/" + id + "/v" + (n - 1) + ".json was changed after v" + n + " sealed it (hash chain broken), or the chain was rewritten")
      }
      for (const [pn, c] of Object.entries(d.properties ?? {}) as [string, CellJson | undefined][]) if (c?.state === "written" && c.writer !== CATALOG_WRITER) fail("C13", labelOf(vs.get(n)!) + "#" + pn + ": written by " + c.writer + ", not " + CATALOG_WRITER)
    }
    const l = lock?.[vc.dir]?.[id]
    if (!l) { fail("C14", "engine/catalog/versions.lock.json has no " + vc.dir + " entry for " + id); continue }
    const top = ns[ns.length - 1]!
    if (l.latest !== top) fail("C14", "engine/catalog/" + vc.dir + "/" + id + ": lock says latest v" + l.latest + " but the newest version file is v" + top + " (a sealed version was removed?)")
    else if (l.tip_sha256 !== sha256(vs.get(top)!)) fail("C14", "engine/catalog/" + vc.dir + "/" + id + "/v" + top + ".json was changed after it was sealed (lock tip hash differs)")
  }
  for (const id of Object.keys(lock?.[vc.dir] ?? {})) if (!versionsOf.has(id)) fail("C14", "engine/catalog/versions.lock.json names " + vc.dir + "/" + id + ", which has no version files")
  versionCount += count
  versionSummary.push(count + " in " + versionsOf.size + " " + vc.dir)
}
const versionsFor = (record: string, id: string) => versionsByRecord.get(record)?.get(id) ?? new Map<number, string>()

// ---- C15 every pinned catalog version exists (company, trend and segment pins)
let pins = 0
const pinChecker = (record: string, kind: string, eid: string | null) => (v: unknown, at: string) => {
  pins++
  if (!Number.isInteger(v) || (v as number) < 1) { fail("C15", at + ": a version pin is a whole number from 1"); return }
  if (eid === null) { fail("C15", at + ": pinned version " + v + " but the record names no " + kind); return }
  if (!versionsFor(record, eid).has(v as number)) fail("C15", at + ": pinned " + kind + " version " + eid + " v" + v + " does not exist in the catalog")
}
for (const { f, label, inst } of parsed) {
  if (inst.record !== "company-relationship.tenant" || !Array.isArray(inst.relationships)) continue
  const cid = inst.key?.companyId?.state === "written" ? inst.key.companyId.value : null
  const checkPin = pinChecker("company.catalog", "company", cid)
  inst.relationships.forEach((ent: CellsJson | undefined, i: number) => {
    const at = label + "#relationships[][" + i + "]"
    const cv = ent?.company_version_at_entry
    if (cv?.state === "written") checkPin(cv.value, at + ".company_version_at_entry")
    else fail("C15", at + ".company_version_at_entry: an entry records the company version current when it was created")
    const am = ent?.["anticipated_moves[]"]
    if (am?.state === "written" && Array.isArray(am.value)) am.value.forEach((c: PinnedJson, j: number) => {
      if (c?.judged_against_company_version === undefined) fail("C15", at + ".anticipated_moves[][" + j + "]: an anticipated move pins the company version it was judged against")
      else checkPin(c.judged_against_company_version, at + ".anticipated_moves[][" + j + "].judged_against_company_version")
    })
    const cl = ent?.["claims[]"]
    if (cl?.state === "written" && Array.isArray(cl.value)) cl.value.forEach((c: PinnedJson, j: number) => {
      if (c?.judged_against_company_version === undefined) fail("C15", at + ".claims[][" + j + "]: a claim pins the company version it was judged against")
      else checkPin(c.judged_against_company_version, at + ".claims[][" + j + "].judged_against_company_version")
    })
  })
}
// trend and segment relationships: the record is the entry; its pin is <kind>_version_at_entry
for (const [rec, field, ptr, cat, kind] of [
  ["trend-relationship.tenant", "trend_version_at_entry", "trendId", "trend.catalog", "trend"],
  ["segment-relationship.tenant", "segment_version_at_entry", "segmentId", "demographic-segment.catalog", "segment"],
  ["market-analysis.tenant", "market_version_at_entry", "marketId", "market.catalog", "market"],
] as const) {
  for (const { f, label, inst } of parsed) {
    if (inst.record !== rec) continue
    const eid = inst.key?.[ptr]?.state === "written" ? inst.key[ptr].value : null
    const pv = inst.properties?.[field]
    if (pv?.state === "written") pinChecker(cat, kind, eid)(pv.value, label + "#" + field)
    else if (!isEmptyFile(f)) fail("C15", label + "#" + field + ": a relationship records the " + kind + " version current when it was created")
    if (rec !== "trend-relationship.tenant") continue
    // the writer of a trend relationship cell is picked by the category of the pinned catalog trend version
    const st = storedByInst.get(rec)!
    let category: string | null = null
    if (eid !== null && pv?.state === "written" && Number.isInteger(pv.value)) {
      const vf = versionsFor(cat, eid).get(pv.value as number)
      if (vf) { try { const c = JSON.parse(readFileSync(vf, "utf8")).properties?.category; if (c?.state === "written") category = c.value } catch {} }
    }
    for (const [n, spec] of Object.entries(st.properties)) {
      const c = inst.properties?.[n]
      if (c?.state !== "written" || !isByCategory(spec.writer)) continue
      if (category === null) { if (pv?.state === "written") fail("C15", label + "#" + n + ": cannot tell the trend category from the pinned trend version"); continue }
      const want = writerFor(spec.writer, null, category)
      if (c.writer !== want) fail("C4", label + "#" + n + ": cell writer " + c.writer + " is not the writer of a " + category + " trend relationship, " + JSON.stringify(want))
    }
  }
}

// the venture profile pins its industry: a catalog industry id and the version current when the venture named it (answer R4)
for (const { f, label, inst } of parsed) {
  if (inst.record !== "venture-profile.tenant" || isEmptyFile(f)) continue
  const c = inst.properties?.industry
  if (c?.state !== "written") continue
  const iv = c.value as { readonly id?: unknown; readonly version?: unknown } | null | undefined
  pinChecker("industry.catalog", "industry", typeof iv?.id === "string" ? iv.id : null)(iv?.version, label + "#industry")
}

// ---- C16 no stored landscape record: the landscape is a derived view over the companies a tenant tracks (T03 closed)
for (const sch of schemas) if (slugOf(sch.id) === "landscape") fail("C16", sch.id + ": landscape is a derived view, not a stored record")
for (const f of treeFiles.filter((x) => x.endsWith(".json"))) {
  let d: RecordJson; try { d = JSON.parse(readText(f)) } catch { continue }
  if (String(d.kind ?? "") === "landscape" || /(^|\/)landscape(\/|\.json$)/.test(labelOf(f)) || /\/landscape\.json$/.test(f)) fail("C16", labelOf(f) + ": a stored landscape record; the landscape is derived by the report skill")
}

// ---- C24 ownership (answer R1): every record has an owner that is a fixed L2 process group or "venture"; every part names exactly one
// writer process, and for an L2-owned record that writer belongs to the owner's L2 (or is platform or catalog code). Any process may read any part.
const OWNER_IDS = new Set<string>([VENTURE, ...Object.values(L2_FOLDERS).flat().map((x) => x.id)])
for (const s of schemas) {
  const o: unknown = s.owner
  if (typeof o !== "string" || !OWNER_IDS.has(o)) { fail("C24", s.id + ": owner must be an L2 process group id (" + [...OWNER_IDS].filter((x) => x !== VENTURE).join(", ") + ") or venture, got " + JSON.stringify(o)); continue }
  for (const [name, lp] of Object.entries(logicalProps(s))) {
    const w: unknown = lp.spec.writer
    if (isUndefined(w)) { fail("C24", s.id + "#" + name + ": a part names exactly one writer process, not UNDEFINED"); continue }
    for (const x of writersOf(w as never) as string[]) {
      if (typeof x !== "string" || x === "") { fail("C24", s.id + "#" + name + ": a part names exactly one writer process"); continue }
      if (o === VENTURE || platform.has(x as never)) continue
      if (!x.startsWith(o + ".")) fail("C24", s.id + "#" + name + ": writer " + x + " is not a process of the owner's L2 " + o)
    }
  }
}
let pointerOutside = 0
for (const pr of pointers) {
  const o: unknown = pr.owner
  if (typeof o === "string" && /^\d+\.\d+$/.test(o)) continue
  if (typeof o === "string" && o === VENTURE) continue
  pointerOutside++
}
notes.push("pointer records whose owner is not yet an L2 id (platform or UNDEFINED, outside the answers): " + pointerOutside)
for (const p of pointers) if (typeof p.owner === "string" && /^\d+\.\d+\.\d+/.test(p.owner)) fail("C24", p.id + ": owner " + p.owner + " is a process; a record is owned by its L2 group")
for (const [id, sk] of skills) {
  const b = baselines.find((bb) => bb.standardReports.includes(id))
  if (typeof sk.owner !== "string" || !OWNER_IDS.has(sk.owner)) fail("C24", "report skill " + id + ": owner must be an L2 id (reports stay owned by their L2 group)")
  else if (b && !String(b.process).startsWith(sk.owner + ".")) fail("C24", "report skill " + id + ": owned by " + sk.owner + " but reports baseline " + b.process)
}

// ---- C20 scales (answer 5): every industry and industry-regulation cell uses one adopted scale; each level has a description;
// the schema's rating enum is exactly the scale's levels (a number scale is an integer cell)
for (const [rid, sp] of Object.entries(CELL_SCALE)) {
  const sch = schemas.find((x) => x.id === rid)
  if (!sch) { fail("C20", rid + ": scaled record has no schema"); continue }
  for (const [n, p] of Object.entries(sch.properties)) {
    if (sp.identity.includes(n)) continue
    const name = sp.cells[n]
    if (name === undefined) { fail("C20", rid + "#" + n + ": a rated cell with no adopted scale"); continue }
    const sc: Scale = SCALES[name]
    const t = p.type as TypeJson | undefined
    const rating = t?.kind === "object" ? t.fields?.rating : undefined
    if (sc.kind === "levels") {
      if (sc.levels.length === 0 || sc.levels.some((l) => l.description.trim() === "")) fail("C20", "scale " + name + ": every level needs a one-line description")
      if (rating?.kind !== "enum" || JSON.stringify(rating.values) !== JSON.stringify(levelsOf(sc))) fail("C20", rid + "#" + n + ": rating values " + JSON.stringify(rating?.values) + " are not the levels of scale " + name + " " + JSON.stringify(levelsOf(sc)))
    } else {
      if (sc.description.trim() === "") fail("C20", "scale " + name + ": needs a description")
      if (rating?.kind !== "integer") fail("C20", rid + "#" + n + ": scale " + name + " is a number of " + sc.unit + "; the rating must be an integer")
    }
  }
  for (const n of Object.keys(sp.cells)) if (!(n in sch.properties)) fail("C20", rid + ": scale map names " + n + ", which is not a property")
}

// ---- C21 approval applies to records only (answer 6): Naive approves each catalog version, the venture approves its own parts
const versionedRecords = new Set<string>(VERSIONED_CATALOG.map((v) => v.record))
for (const { f, label, inst } of parsed) {
  if (isEmptyFile(f)) continue
  const rv = Object.entries(inst.review ?? {}) as [string, CellJson | undefined][]
  if (versionedRecords.has(inst.record)) {
    for (const [w, r] of rv) {
      if (w !== CATALOG_WRITER) fail("C21", label + ": a catalog version is reviewed as one part, " + CATALOG_WRITER + ", not " + w)
      if (r?.state === "approved" && r.by !== "naive") fail("C21", label + ": a catalog version is approved by naive, not " + JSON.stringify(r.by))
    }
  } else if (inst.scope === "tenant") {
    for (const [w, r] of rv) if (r?.state === "approved" && r.by === "naive") fail("C21", label + ": part " + w + " is approved by naive; a venture approves its own records")
  }
}

// ---- C22 company products have stable ids; against_company_product exists in the pinned company version (answer 9)
const productIdsAt = (cid: string, v: number): Set<string> | null => {
  const vf = versionsFor("company.catalog", cid).get(v)
  if (!vf) return null
  try { const c = JSON.parse(readFileSync(vf, "utf8")).properties?.["products[]"]; return new Set(c?.state === "written" && Array.isArray(c.value) ? c.value.map((x: IdJson) => x?.id as string) : []) } catch { return null }
}
for (const [cid, vs] of versionsByRecord.get("company.catalog") ?? new Map()) for (const [n, vf] of vs) {
  let c: CellJson | undefined; try { c = JSON.parse(readFileSync(vf, "utf8")).properties?.["products[]"] } catch { continue }
  if (c?.state !== "written" || !Array.isArray(c.value)) continue
  const ids = c.value.map((x: IdJson) => x?.id)
  if (ids.some((x: unknown) => typeof x !== "string" || x === "")) fail("C22", labelOf(vf) + ": every product has a non-empty id")
  if (new Set(ids).size !== ids.length) fail("C22", labelOf(vf) + ": product ids repeat in " + cid + " v" + n)
}
for (const { label, inst } of parsed) {
  if (inst.record !== "company-relationship.tenant" || !Array.isArray(inst.relationships)) continue
  const cid = inst.key?.companyId?.state === "written" ? inst.key.companyId.value : null
  inst.relationships.forEach((ent: CellsJson | undefined, i: number) => {
    const ap = ent?.against_company_product
    if (ap?.state !== "written" || ap.value === null) return
    const v = ent?.company_version_at_entry?.value
    const ids = cid !== null && Number.isInteger(v) ? productIdsAt(cid, v as number) : null
    if (ids === null) fail("C22", label + "#relationships[][" + i + "].against_company_product: no pinned company version to look the product up in")
    else if (!ids.has(ap.value as string)) fail("C22", label + "#relationships[][" + i + "].against_company_product: product " + JSON.stringify(ap.value) + " is not in " + cid + " v" + v)
  })
}

// ---- C23 industry-regulation keys (answer 4): id = <industry>--<jurisdiction>, and the industry is a catalog industry
for (const [id, vs] of versionsByRecord.get("industry-regulation.catalog") ?? new Map()) for (const [, vf] of vs) {
  let d: RecordJson; try { d = JSON.parse(readFileSync(vf, "utf8")) } catch { continue }
  const ind = d.properties?.industry, jur = d.properties?.jurisdiction
  if (ind?.state !== "written" || jur?.state !== "written") { fail("C23", labelOf(vf) + ": industry and jurisdiction are written; they are the key"); continue }
  if (id !== ind.value + "--" + jur.value) fail("C23", labelOf(vf) + ": id " + id + " is not " + ind.value + "--" + jur.value)
  if (!versionsByRecord.get("industry.catalog")?.has(ind.value as string)) fail("C23", labelOf(vf) + ": industry " + ind.value + " is not a catalog industry")
}

// completeness of each tenant's baseline, evaluated on the instances in venture/ and engine/catalog/
const treeInstances: InstanceJson[] = []
for (const f of files) { try { const d = JSON.parse(readText(f)); d.path = labelOf(f); d.record = recOf(d); treeInstances.push(d) } catch {} }

// ---- C17 baseline pin manifest: every pin exists in the catalog; every essential catalog record the baseline includes is pinned
// ---- C18 sealed baselines are immutable and append-only: consecutive v1..vN, hash chain, sealed.lock.json anchors each sealed baseline
// ---- C19 the standard report renders from the pinned versions, never from "latest"
const manifests: ManifestEntry[] = []   // { f, label, m }
const sealedLocks = new Map<string, RecordJson>()   // L2 folder -> its sealed.lock.json (reserved name, one per L2 folder)
for (const f of treeFiles.filter(isSealedLock)) { const d = jsonOf.get(f); if (d === undefined) fail("C18", labelOf(f) + ": not JSON"); else sealedLocks.set(f.slice(0, f.lastIndexOf("/")), d) }
for (const f of treeFiles.filter(isManifestFile).sort()) manifests.push({ f, label: labelOf(f), m: jsonOf.get(f)! })
const l2DirOf = (f: string): string | null => { const rel = f.slice(ventureRoot.length + 1).split("/"); return rel.length >= 5 ? join(ventureRoot, rel[0]!, rel[1]!, rel[2]!) : null }   // venture/<tenant>/<L1>/<L2>
const CATALOG_ESSENTIAL = (b: BaselineDefinition) => b.essential.map((e) => e.record).filter((r: string) => VERSIONED_CATALOG.some((v) => v.record === r))
// a baseline is owned by an L2 folder and scoped per process: one chain per (L2 folder, process), files <process>-v<N>.json
const groups = new Map<string, { l2: string; process: string; byN: Map<number, ManifestEntry> }>()
for (const x of manifests) {
  const base = baseOf(x.f)
  if (base === "template.ts") continue
  const l2 = l2DirOf(x.f)
  if (l2 === null) { fail("C17", x.label + ": a baseline sits below an L2 folder"); continue }
  const m = x.m
  const proc = String(m.process)
  const mm = new RegExp("^" + proc.replace(/\./g, "\\.") + "-v(\\d+)\\.json$").exec(base)
  if (!mm) { fail("C18", x.label + ": a baseline manifest is named <process>-v<N>.json, for process " + proc); continue }
  const key = l2 + "|" + proc
  if (!groups.has(key)) groups.set(key, { l2, process: proc, byN: new Map() })
  groups.get(key)!.byN.set(Number(mm[1]), x)
  const tenant = x.f.slice(ventureRoot.length + 1).split("/")[0]!
  if (m.kind !== "baseline" || m.scope !== "tenant") fail("C17", x.label + ": not a baseline record")
  if (m.tenant !== tenant) fail("C17", x.label + ": tenant " + JSON.stringify(m.tenant) + " is not " + tenant)
  if (m.baseline !== Number(mm[1])) fail("C18", x.label + ": baseline " + JSON.stringify(m.baseline) + " is not " + mm[1])
  if (m.state !== "draft" && m.state !== "sealed") fail("C18", x.label + ": state must be draft or sealed")
  // only ids and version numbers, never catalog fields
  for (const k of Object.keys(m)) if (!["kind", "scope", "tenant", "process", "baseline", "state", "pins", "previous_sha256"].includes(k)) fail("C17", x.label + ": field " + k + " is not allowed; a manifest holds only ids and version numbers")
  for (const [rec, pins] of Object.entries(m.pins ?? {}) as [string, Readonly<Record<string, unknown>> | undefined][]) {
    if (!VERSIONED_CATALOG.some((v) => v.record === rec)) { fail("C17", x.label + ": pins " + rec + ", which is not a versioned catalog record"); continue }
    for (const [id, v] of Object.entries(pins ?? {})) {
      if (!Number.isInteger(v) || (v as number) < 1) { fail("C17", x.label + ": pin " + rec + " " + id + " must be a whole version number from 1"); continue }
      if (!versionsByRecord.get(rec)?.get(id)?.has(v as number)) fail("C17", x.label + ": pin " + rec + " " + id + " v" + v + " does not exist in the catalog")
    }
  }
}
for (const g of groups.values()) {
  const ns = [...g.byN.keys()].sort((a, b) => a - b)
  const slock = sealedLocks.get(g.l2) ?? {}
  const lk = (n: number) => g.process + "-v" + n
  ns.forEach((n, i) => { if (n !== i + 1) fail("C18", labelOf(g.l2) + ": baselines of " + g.process + " must be v1..vN with no gaps, found v" + ns.join(", v")) })
  for (const n of ns) {
    const x = g.byN.get(n)!
    if (n === 1) { if (x.m.previous_sha256 !== null) fail("C18", x.label + ": v1 has previous_sha256 null") }
    else if (g.byN.has(n - 1) && x.m.previous_sha256 !== sha256(g.byN.get(n - 1)!.f)) fail("C18", labelOf(g.byN.get(n - 1)!.f) + " was changed after baseline v" + n + " sealed the chain, or the chain was rewritten")
    if (n < ns[ns.length - 1]! && x.m.state !== "sealed") fail("C18", x.label + ": an earlier baseline must be sealed before the next one starts")
    if (x.m.state === "sealed") {
      if (slock[lk(n)] !== sha256(x.f)) fail("C18", x.label + ": sealed baseline changed, or sealed.lock.json does not anchor it")
    } else if (slock[lk(n)] !== undefined) fail("C18", x.label + ": sealed.lock.json anchors it, but its state is not sealed")
  }
  // C17 coverage: the newest baseline pins every essential catalog record it includes
  if (ns.length) {
    const x = g.byN.get(ns[ns.length - 1]!)!
    const tenant = x.f.slice(ventureRoot.length + 1).split("/")[0]!
    const b = baselines.find((bb) => bb.process === x.m.process)
    if (!b) fail("C17", x.label + ": process " + JSON.stringify(x.m.process) + " has no baseline definition")
    else {
      const ventureInst = treeInstances.filter((i) => !i.path.startsWith("venture/") || i.path.startsWith("venture/" + tenant + "/"))
      const included = includedCatalogIds(ventureInst as readonly InstanceLike[])
      for (const rec of CATALOG_ESSENTIAL(b)) for (const id of [...(included[rec] ?? new Set<string>())].sort())
        if (x.m.pins?.[rec]?.[id] === undefined) fail("C17", x.label + ": baseline does not pin " + rec + " " + id + ", an essential catalog record it includes")
      for (const rec of Object.keys(x.m.pins ?? {})) if (!CATALOG_ESSENTIAL(b).includes(rec)) fail("C17", x.label + ": pins " + rec + ", which is not an essential catalog record of baseline " + b.process)
    }
  }
}
for (const [dir, lockObj] of sealedLocks) for (const k of Object.keys(lockObj)) {
  const mm = /^(.*)-v(\d+)$/.exec(k)
  const g = mm ? groups.get(dir + "|" + mm[1]) : undefined
  if (!mm || !g || g.byN.get(Number(mm[2]))?.m.state !== "sealed") fail("C18", labelOf(dir) + "/sealed.lock.json names " + k + ", which is not a sealed baseline")
}

// C19: a standard report skill must declare that it renders from the baseline's pinned versions
for (const b of baselines) for (const id of b.standardReports) {
  const sk = skills.get(id)
  if (sk && sk.rendersFrom !== "baseline-pins") fail("C19", "standard report " + id + " must declare rendersFrom: baseline-pins; a baseline report renders from the pinned versions, never from latest")
}

// C21: a sealed baseline needs every pinned record approved (and every essential record present)
for (const x of manifests) {
  if (x.m.state !== "sealed") continue
  const b = baselines.find((bb) => bb.process === x.m.process)
  if (!b) continue
  const tenant = x.f.slice(ventureRoot.length + 1).split("/")[0]!
  const inst = treeInstances.filter((i) => !i.path.startsWith("venture/") || i.path.startsWith("venture/" + tenant + "/"))
  const c = evaluateBaseline(b, inst as readonly InstanceLike[], x.m as PinManifest)
  if (!c.complete) fail("C21", x.label + ": sealed, but not every pinned record is approved: " + c.records.filter((r) => !r.ok).flatMap((r) => r.reasons).join("; "))
}

const completenessLines: string[] = []
for (const b of baselines) {
  const mans = manifests.filter((x) => x.m.process === b.process && !x.f.endsWith("/template.ts")).sort((a, c) => (a.m.baseline ?? 0) - (c.m.baseline ?? 0))
  const cur = mans[mans.length - 1]
  const report = (c: Completeness, head: string) => {
    completenessLines.push(head + ": " + (c.complete ? "complete" : "incomplete") + " [" + c.basis + "]")
    for (const r of c.records) completenessLines.push("  " + (r.ok ? "ok     " : "missing") + " " + r.record + (r.reasons.length ? ": " + r.reasons.join("; ") : ""))
    completenessLines.push("  undecided (not counted): " + (c.undecided.join(", ") || "none"))
  }
  if (cur) report(evaluateBaseline(b, treeInstances as readonly InstanceLike[], cur.m as PinManifest), "baseline " + b.process + " v" + cur.m.baseline + " for acme (" + cur.m.state + ")")
  const latest = evaluateBaseline(b, treeInstances as readonly InstanceLike[])
  if (!cur || cur.m.state === "sealed") report(latest, "readiness of the next draft baseline " + b.process + " for acme")
  else completenessLines.push("readiness on latest versions: same as above while v" + cur.m.baseline + " is a draft that pins the latest versions" + (latest.complete ? " (complete)" : " (incomplete)"))
}

// ================================================================ conventions of Dec 12, 2026 (pt906u): C26..C36
const WHERE: Record<string, string> = { root: "at the venture root", frame: "at the venture root, in an L1 folder or in an L2 folder", any: "in any built folder", below: "in an L2 folder or below it" }
const tenantRootOf = (f: string) => join(ventureRoot, f.slice(ventureRoot.length + 1).split("/")[0]!)
const ventureCode = ventureFiles.filter((f) => !isPublic(f) && baseOf(f) in RESERVED_CODE_FILES)
const codeText = new Map(ventureCode.map((f) => [f, readFileSync(f, "utf8")]))
// ---- C26 placement of reserved code files; the required root files exist
for (const v of ventureDirs) {
  const T = join(ventureRoot, v)
  for (const [n, spec] of Object.entries(RESERVED_CODE_FILES)) if (spec.required && !existsSync(join(T, n))) fail("C26", "venture/" + v + "/" + n + " is required at the venture root: " + spec.does)
  for (const [n, spec] of Object.entries(ROOT_FILES)) if (spec.required && !existsSync(join(T, n))) fail("C26", "venture/" + v + "/" + n + " is required at the venture root: " + spec.does)
}
for (const f of ventureCode) {
  const segs = tenantSegs(f), spec = RESERVED_CODE_FILES[baseOf(f)]!, depth = segs.length - 1
  const ok = spec.where === "root" ? depth === 0 : spec.where === "frame" ? depth <= 2 : spec.where === "below" ? depth >= 2 : true
  if (!ok) fail("C26", labelOf(f) + ": " + baseOf(f) + " may sit only " + WHERE[spec.where])
}
// ---- C27 convention contracts
for (const f of [...ventureCode, ...templateFilesOfCatalog()]) {
  const name = baseOf(f), spec = RESERVED_CODE_FILES[name]!, text = codeText.get(f) ?? readFileSync(f, "utf8")
  if (!new RegExp("export\\s+default\\b[\\s\\S]*\\bsatisfies\\s+" + spec.satisfies + "\\b").test(text)) fail("C27", labelOf(f) + ": must default-export a value that satisfies " + spec.satisfies + " (engine/effect/conventions.ts)")
  if (name === "report.ts" && !/\brender:\s*"(snapshot|on-demand)"/.test(text)) fail("C27", labelOf(f) + ': must declare its render mode, render: "snapshot" or "on-demand"')
  if (name === "route.ts" && /\b(Writer_[0-9_]+|Proxy|RecordStore|writeVenture)\b|\.write\(/.test(text)) fail("C27", labelOf(f) + ": route.ts serves records read-only; it may not reach a writer, the Proxy or the RecordStore")
  if (name === "naive.config.ts") {
    const vj = jsonOf.get(join(tenantRootOf(f), "venture.json")), facts: string[] = []
    const walk = (x: unknown): void => { if (typeof x === "string") { if (x.length >= 3 && !/^(written|unwritten|draft|approved|venture|tenant|catalog)$/.test(x) && !/^\d{4}-\d{2}-\d{2}T/.test(x)) facts.push(x) } else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) if (k !== "writer" && k !== "at" && k !== "state" && k !== "kind" && k !== "scope") walk(y) }
    walk(vj?.properties); walk(vj?.key)
    const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1")   // comments may explain; code may not hold facts
    const hit = facts.find((x) => code.includes('"' + x + '"')) ?? code.match(/\b(legal_entity|industry|pins|venture_name)\b/)?.[0]
    if (hit) fail("C27", labelOf(f) + ": naive.config.ts holds wiring only (adapters as Layers); it names a venture fact " + JSON.stringify(hit))
  }
}
function templateFilesOfCatalog(): string[] { return catalogFiles.filter((f) => baseOf(f) === "template.ts") }
// ---- C28 templates (the build and the empty-instance checks run in discovery and C4)
for (const [f, built] of templateBuilt) {
  const dir = f.slice(0, f.lastIndexOf("/"))
  for (const g of treeFiles) {
    if (g.slice(0, g.lastIndexOf("/")) !== dir || g === f || !jsonOf.has(g) || isSealedLock(g)) continue
    if (jsonOf.get(g)?.kind !== built.kind) fail("C28", labelOf(g) + ": sits beside a template of kind " + built.kind + " but holds kind " + JSON.stringify(jsonOf.get(g)?.kind) + "; a template's folder holds records of its kind only")
  }
}
for (const f of files) {
  if (!f.startsWith(ventureRoot + "/") || templateBuilt.has(f)) continue
  const d = jsonOf.get(f), segs = tenantSegs(f)
  if (!d || segs.length < 3 || ventureWide.has(recOf(d))) continue
  const l2dir = join(tenantRootOf(f), segs[0]!, segs[1]!) + "/"
  if (![...templateBuilt.entries()].some(([t, b]) => t.startsWith(l2dir) && b.kind === d.kind)) fail("C28", labelOf(f) + ": no template.ts in its L2 folder builds kind " + d.kind)
}
// ---- C29 underscore privacy: _folders are ignored; the underscore marks folders only
for (const [root, all] of [[ventureRoot, ventureFilesAll], [catalogRoot, catalogFilesAll]] as const)
  for (const f of all) if (!inIgnoredFolder(root, f) && baseOf(f).startsWith("_")) fail("C29", labelOf(f) + ": a file name starting with _; the underscore marks private folders only (templates replace _empty.json)")
// ---- C30 secrets
for (const v of ventureDirs) {
  const T = join(ventureRoot, v), gi = join(T, ".gitignore")
  const lines = existsSync(gi) ? readFileSync(gi, "utf8").split("\n").map((x) => x.trim()) : []
  if (!lines.includes(".env") && !lines.includes(".env*")) fail("C30", "venture/" + v + "/.gitignore must ignore .env")
  if (!lines.includes(".env.*") && !lines.includes(".env*")) fail("C30", "venture/" + v + "/.gitignore must ignore .env.* (one secrets file per environment)")
  const ex = join(T, ".env.example")
  if (existsSync(ex)) for (const l of readFileSync(ex, "utf8").split("\n")) if (l.trim() && !l.trim().startsWith("#") && !/^[A-Z][A-Z0-9_]*=\s*$/.test(l.trim())) fail("C30", "venture/" + v + "/.env.example: " + l.split("=")[0] + " has a value; the example holds names only")
}
for (const [f, text] of codeText) {
  if (/\bprocess\.env\b/.test(text)) fail("C30", labelOf(f) + ": reads process.env; secrets are read through Effect Config.Redacted in an adapter")
  const m = text.match(/Config\.(String|string|NonEmptyString|nonEmptyString)\(\s*"([A-Z0-9_]*(TOKEN|SECRET|KEY|PASSWORD)[A-Z0-9_]*)"/)
  if (m) fail("C30", labelOf(f) + ": reads the secret " + m[2] + " as plain " + m[1] + "; use Config.Redacted")
  if (/\bRedacted\.value\(/.test(text)) fail("C30", labelOf(f) + ": unwraps a Redacted secret in venture code; only adapters may")
}
// ---- C31 sensitive fields are typed vaultRef() (values are checked in C4 and reported as C31)
const sensWalk = (t: TypeJson | undefined, at: string, sid: string): void => {
  if (!t || typeof t !== "object" || isUndefined(t)) return
  const leaf = at.split(/[.#]/).pop()!.replace(/\[\]$/, "")
  if (SENSITIVE_FIELD_NAMES.test(leaf) && t.kind !== "vault-ref" && !(t.kind === "list" && t.of?.kind === "vault-ref")) fail("C31", sid + "#" + at + ": a sensitive field must be typed vaultRef(); the tree holds only a vault reference")
  if (t.kind === "list") sensWalk(t.of, at, sid)
  if (t.kind === "object") for (const [k, y] of Object.entries(t.fields ?? {})) sensWalk(y, at + "." + k, sid)
}
for (const sc of schemas) for (const [n, p] of Object.entries(sc.properties)) sensWalk(p.type as TypeJson, n, sc.id)
// ---- C32 the venture is a workspace package; dependencies go one way
const EXPORT_OK = (k: string) => k === "./venture.json" || k === "./package.json" || k === "./public/*" || k === "./*/route.ts" || /^\.\/[a-z0-9\-/]+\/route\.ts$/.test(k)
for (const v of ventureDirs) {
  const pf = join(ventureRoot, v, "package.json"); if (!existsSync(pf)) continue
  let pkg: PackageJson; try { pkg = JSON.parse(readFileSync(pf, "utf8")) } catch { fail("C32", "venture/" + v + "/package.json is not JSON"); continue }
  if (pkg.name !== "@ventures/" + v) fail("C32", "venture/" + v + "/package.json: name must be @ventures/" + v)
  if (pkg.private !== true) fail("C32", "venture/" + v + "/package.json: must be private (never published to a registry)")
  for (const k of Object.keys(pkg.exports ?? {})) if (!EXPORT_OK(k)) fail("C32", "venture/" + v + "/package.json exports " + k + "; apps may depend only on venture.json, public/ and route.ts files")
  for (const sec of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) for (const d of Object.keys(pkg[sec] ?? {})) if (!DEPENDENCY_ALLOWED.test(d)) fail("C32", "venture/" + v + "/package.json: " + sec + " " + d + "; a venture depends only on effect, @effect/*, @opentelemetry/* and @naive/engine")
}
for (const [f, text] of codeText) {
  const T = tenantRootOf(f)
  for (const m of text.matchAll(/^\s*(?:import|export)\s[^\n]*?\bfrom\s*["']([^"']+)["']|^\s*\}\s*from\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)|^\s*import\s+["']([^"']+)["']/gm)) {
    const spec = (m[1] ?? m[2] ?? m[3] ?? m[4])!
    if (spec.startsWith(".")) { const to = resolve(f.slice(0, f.lastIndexOf("/")), spec); if (!to.startsWith(T + "/")) fail("C32", labelOf(f) + ": imports " + spec + ", outside the venture; the venture never imports app or engine code by path") }
    else if (!IMPORT_ALLOWED.test(spec)) fail("C32", labelOf(f) + ": imports " + spec + "; venture code imports only effect, @effect/*, @opentelemetry/* and @naive/engine/*")
  }
}
// ---- C33 defined folders: an L1 or L2 folder is built once its README.md exists
for (const f of ventureFiles) {
  const segs = tenantSegs(f), T = tenantRootOf(f)
  if (segs.length < 2 || segs[0] === PUBLIC_FOLDER) continue
  if (!existsSync(join(T, segs[0]!, "README.md"))) { fail("C33", labelOf(f) + ": " + segs[0] + "/ is not built yet (no README.md); nothing may be written there"); continue }
  if (segs.length >= 3 && segs[1] !== "README.md" && !existsSync(join(T, segs[0]!, segs[1]!, "README.md"))) fail("C33", labelOf(f) + ": " + segs[0] + "/" + segs[1] + "/ is not built yet (no README.md); nothing may be written there")
}
// ---- C34 public/ holds sealed snapshots of a report.ts; reports/ is retired
const walkDirs = (d: string, out: string[] = []): string[] => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory() && e.name !== "node_modules" && !e.name.startsWith("_")) { out.push(join(d, e.name)); walkDirs(join(d, e.name), out) } return out }
for (const v of ventureDirs) {
  const T = join(ventureRoot, v)
  for (const d of walkDirs(T)) {
    const n = d.split("/").pop()!
    if (n in RETIRED_FOLDERS) fail("C34", labelOf(d) + "/: " + RETIRED_FOLDERS[n])
    if (n === PUBLIC_FOLDER && d !== join(T, PUBLIC_FOLDER)) fail("C34", labelOf(d) + "/: public/ sits only at the venture root")
  }
}
for (const f of ventureFiles.filter(isPublic)) {
  const segs = tenantSegs(f).slice(1), T = tenantRootOf(f)
  if (segs.join("/") === "README.md" || segs.slice(0, -1).includes("assets")) continue
  const m = segs[segs.length - 1]!.match(/^([a-z0-9-]+)\.(\d+(?:\.\d+)*)-v(\d+)\.html$/)
  const dir = segs.slice(0, -1).join("/"), rp = join(T, dir, "report.ts")
  if (!m || !dir || !existsSync(rp)) { fail("C34", labelOf(f) + ": public/ holds only <skill>.<process>-v<N>.html snapshots under the path of their report.ts (or files under assets/)"); continue }
  const rep = ((await import(pathToFileURL(rp).href)) as { default: { skill: { id: string }; render: string } }).default
  if (rep.skill.id !== m[1]) fail("C34", labelOf(f) + ": names skill " + m[1] + ", but " + labelOf(rp) + " renders " + rep.skill.id)
  if (rep.render !== "snapshot") fail("C34", labelOf(f) + ": " + labelOf(rp) + " renders on demand; on-demand reports are never saved")
  const sealedHere = manifests.some((x) => x.f.startsWith(T + "/") && x.m.process === m[2] && x.m.baseline === Number(m[3]) && x.m.state === "sealed")
  if (!sealedHere) fail("C34", labelOf(f) + ": baseline " + m[2] + "-v" + m[3] + " is not sealed; drafts render on demand and are never saved")
}
// ---- C35 brand-asset pointers
for (const v of ventureDirs) for (const n of ["icon.ts", "opengraph-image.ts"]) {
  const f = join(ventureRoot, v, n); if (!existsSync(f)) continue
  const p = readFileSync(f, "utf8").match(/points_to:\s*"([^"]+)"/)?.[1]
  const segs = p ? p.split("/") : [], tgt = p ? join(ventureRoot, v, p) : ""
  const okL2 = segs[0] === "marketing-and-sales" && (L2_FOLDERS["marketing-and-sales"] ?? []).some((x) => x.folder === segs[1])
  let kind: unknown; try { kind = p && existsSync(tgt) ? JSON.parse(readFileSync(tgt, "utf8")).kind : undefined } catch { kind = undefined }
  if (!p || !okL2 || kind !== "brand-asset") fail("C35", labelOf(f) + ": points_to " + JSON.stringify(p ?? null) + " is not a brand-asset record under an L2 folder of marketing-and-sales (PCF 3.0)")
}
// ---- C36 failures records
const processWritten = new Set<string>()
for (const sc of schemas) if (typeof sc.owner === "string" && sc.owner !== VENTURE && !String(sc.id).endsWith("/failures")) for (const p of Object.values(sc.properties)) for (const w of writersOf(p.writer)) if (/^\d/.test(String(w))) processWritten.add(sc.owner)
for (const l2 of processWritten) {
  const fs = schemas.find((x) => x.owner === l2 && String(x.id).endsWith("/failures"))
  if (!fs) fail("C36", "L2 " + l2 + " owns process-written kinds but no failures kind")
  else if (fs.properties["failures[]"]?.writer !== "platform:error-boundary") fail("C36", fs.id + "#failures[]: written only by platform:error-boundary")
}
for (const v of ventureDirs) for (const l1 of L1_FOLDERS) for (const l2 of L2_FOLDERS[l1.folder] ?? []) {
  const dir = join(ventureRoot, v, l1.folder, l2.folder) + "/"
  const holds = files.some((f) => f.startsWith(dir) && ownerOfKind(recOf(jsonOf.get(f))) === l2.id && jsonOf.get(f)?.kind !== "failures")
  if (holds && !files.some((f) => f.startsWith(dir) && jsonOf.get(f)?.kind === "failures")) fail("C36", labelOf(dir.slice(0, -1)) + "/: holds records of " + l2.id + " but no failures record (every failure is written and traced)")
}
for (const f of files) {
  const d = jsonOf.get(f); if (d?.kind !== "failures") continue
  const c = d.properties?.["failures[]"], o = ownerOfKind(recOf(d))
  if (c?.state === "written" && Array.isArray(c.value)) for (const e of c.value) if (!String(e?.process ?? "").startsWith(o + ".")) fail("C36", labelOf(f) + ": failure of process " + JSON.stringify(e?.process) + " recorded in the failures of " + o + "; each L2 records its own processes' failures")
}

// ---- C37 process inputs (decision 20): inputs.ts declares every upstream input of the process as needed to start or to seal
// (or UNDEFINED while the label is pending). Drafts are never blocked here (start inputs are enforced at run time by
// the StartInputs Layer); a sealed baseline needs every seal input sealed by its producer in the same venture.
const { default: inputsDecl } = (await load("inputs.ts")) as { default: { process: string; inputs: readonly { record: string; from: readonly string[]; need: unknown; readBy: readonly string[] }[] } }
const upstream = new Map<string, Set<string>>()
for (const e of children) for (const rd of (e.reads ?? [])) {
  const rec = String(rd.record), sc = byId.get(rec)
  const props: readonly string[] = sc ? (rd.properties === "*" ? Object.keys(sc.properties) : rd.properties) : []
  const specOf = (p: string): PropertySpec | undefined => {   // a read names a logical property; its spec lives in the stored schemas (entries included)
    for (const st of stored.filter((x) => x.logical === rec)) {
      const hit = st.properties?.[p] ?? (st.entrySpec && p.startsWith(st.entrySpec.name + ".") ? st.entrySpec.properties?.[p.slice(st.entrySpec.name.length + 1)] : undefined)
      if (hit) return hit
    }
    return sc!.properties[p]
  }
  const ext = !sc || props.some((p) => specOf(p) !== undefined && writersOf(specOf(p)!.writer).some((w) => !(inside as Set<string>).has(String(w)) && w !== CATALOG_WRITER && !l3.platformWriters.includes(String(w))))   // the L3's own platform writers are not upstream
  if (ext) { if (!upstream.has(rec)) upstream.set(rec, new Set()); upstream.get(rec)!.add(e.id) }
}
const declared = new Map(inputsDecl.inputs.map((i) => [i.record, i]))
if (inputsDecl.process !== (l3 as { id?: string }).id) fail("C37", "inputs.ts declares process " + inputsDecl.process + ", not " + (l3 as { id?: string }).id)
for (const [rec, by] of upstream) {
  const d = declared.get(rec)
  if (!d) { fail("C37", "inputs.ts: upstream input " + rec + " (read by " + [...by].sort().join(", ") + ") is not declared"); continue }
  if (JSON.stringify([...d.readBy].sort()) !== JSON.stringify([...by].sort())) fail("C37", "inputs.ts: " + rec + " readBy " + d.readBy.join(", ") + " differs from the elements that read it: " + [...by].sort().join(", "))
}
let inputsPending = 0
for (const i of inputsDecl.inputs) {
  if (!upstream.has(i.record)) fail("C37", "inputs.ts: " + i.record + " is not an upstream input (no element reads it, or a 1.1.1 element writes it)")
  if (isUndefined(i.need)) inputsPending++
  else if (i.need !== "start" && i.need !== "seal") fail("C37", "inputs.ts: " + i.record + " need must be start, seal or UNDEFINED, got " + JSON.stringify(i.need))
}
const sealedBy = (tenant: string, p: string) => manifests.some((y) => y.f.startsWith(tenant + "/") && y.m.state === "sealed" && typeof y.m.process === "string" && (p === y.m.process || p.startsWith(y.m.process + ".") || y.m.process.startsWith(p + ".")))
for (const x of manifests) {
  if (x.m.state !== "sealed" || x.m.process !== inputsDecl.process) continue
  const T = tenantRootOf(x.f)
  for (const i of inputsDecl.inputs) if (i.need === "seal" && (i.from.length === 0 || !i.from.every((p) => sealedBy(T, p))))
    fail("C37", x.label + ": sealed, but its seal input " + i.record + " (from " + (i.from.join(", ") || "an UNDEFINED owner") + ") is not sealed; the baseline stays a draft until it is")
}
notes.push("process inputs of " + inputsDecl.process + ": " + inputsDecl.inputs.length + " declared, " + inputsPending + " with the label pending (D20)")

// ---- C45 every 1.1.1 input names a producing process. An empty from, or a name that is not a PCF id, fails.
{
  const producer = /^\d+(\.\d+)+$/
  for (const i of inputsDecl.inputs) if (i.from.length === 0 || !i.from.every((p) => producer.test(p)))
    fail("C45", "input " + i.record + " has no producing process (" + (i.from.join(", ") || "none") + ")")
}

// ---- C44 the retired goals term is banned in the scaffold engine and in the scaffold design docs.
// The letters are split so this file does not contain the term it bans. packages/naive is not scanned.
{
  const banned = ["t", "e", "l", "o", "s"].join("")
  const bannedRe = new RegExp("(^|[^a-z])" + banned + "([^a-z]|$)", "i")
  const textExt = new Set([".ts", ".md", ".json", ".py", ".svg"])
  const hit = (file: string) => {
    if (!textExt.has(extname(file))) return
    if (!bannedRe.test(readFileSync(file, "utf8"))) return
    const where = file.startsWith(scaffoldRoot + "/") ? labelOf(file) : file
    fail("C44", where + " uses a retired term")
  }
  for (const f of allFiles(scaffoldRoot)) hit(f)
  const repoRoot = dirname(dirname(scaffoldRoot))
  for (const rel of [
    "docs/design/SCAFFOLD_1_1_1_2026-12-12.md",
    "docs/design/PROCESS_DEPENDENCIES_2026-12-12.md",
    "docs/design/DISCOVERY_EXIT_DERIVATION_2026-12-12.md",
    "docs/design/INPUTS_1_1_1_2026-12-12.md",
    "docs/design/EFFECT_TYPES_1_1_1_2026-12-12.md",
  ]) {
    const p = join(repoRoot, rel)
    if (existsSync(p)) hit(p)
  }
}

// ---- C39 to C43. Order is derived from the dependency graph. Discovery's exit list is derived the same way.
{
  const live = children.map((e) => ({ id: e.id, name: e.name, level: e.level, writes: e.writes }))
  for (const c of cyclesOf(edgesOf("start"))) fail("C39", "start cycle " + c.join(" -> "))
  for (const c of cyclesOf(edgesOf("seal"))) fail("C40", "seal cycle " + c.join(" -> "))
  for (const x of laterPhaseStarts()) fail("C41", x.reader + " starts on " + x.record + " written by " + x.writer + ", which is mapped to a later phase")
  for (const x of scopeMisses()) fail("C42", x.process + " start input " + x.record + " does not set scope and has no reason")
  const derived = deriveDiscovery(live)
  for (const p of derived.missingFromMap) fail("C43", "Discovery exit needs " + p + ", which is not in the Discovery mapping")
  notes.push("discovery exit: " + derived.rows.map((r) => r.element + " writes " + r.record).join("; "))
  notes.push("discovery gaps: " + (derived.gaps.map((g) => g.legacy + " " + g.gap).join(", ") || "none"))
  notes.push("legacy discovery records deleted or replaced are a migration table, not exit requirements")
}

// ---- C38 no gate fails silently (decision 21): every refusal a run-time gate can raise has a full explanation. Each code in
// REFUSALS must build a Refusal that decodes (gate, what was refused, rule, process, explanation, missing, next actions), name
// a rule this checker enforces, and every gate error in engine/effect is constructed with its refusal.
{
  const R = (await import(pathToFileURL(join(scaffoldRoot, "engine/effect/refusal.ts")).href)) as { REFUSALS: typeof Refusals; Refusal: typeof RefusalSchema }
  const { Schema } = await import("effect")
  const decode = Schema.decodeUnknownExit(R.Refusal)
  const codes = new Set(Object.keys(R.REFUSALS))
  const reasons = [...readFileSync(join(scaffoldRoot, "engine/effect/services.ts"), "utf8").matchAll(/^\s*\|\s*"([a-z-]+)"/gm)].map((m) => m[1]!)
  for (const c of [...reasons, "not-ready", "seal-input-unsealed"]) if (!codes.has(c)) fail("C38", "refusal " + c + " has no entry in engine/effect/refusal.ts REFUSALS")
  for (const [c, sp] of Object.entries(R.REFUSALS)) {
    const sample = { gate: sp?.gate, rule: sp?.rule, next: sp?.next, refused: "sample", process: "1.1.1.1", explanation: sp?.means, missing: null }
    const ex = decode(sample)
    if (!Exit.isSuccess(ex)) fail("C38", "refusal " + c + ": does not build a complete refusal (" + String(Cause.squash(ex.cause)).split("\n").slice(0, 2).join(" ").slice(0, 200) + ")")
    const n = Number(String(sp?.rule ?? "").slice(1))
    if (!(n >= 1 && n <= 45)) fail("C38", "refusal " + c + ": rule " + JSON.stringify(sp?.rule) + " is not a rule this checker enforces")
  }
  for (const f of allFiles(join(scaffoldRoot, "engine/effect")).filter((x) => x.endsWith(".ts"))) {
    const t = readFileSync(f, "utf8")
    for (const m of t.matchAll(/new (ProxyRejected|NotReady|SealRefused)\(\{([^\n]*)/g)) if (!/\brefusal:\s*refusalOf\(/.test(m[2]!)) fail("C38", labelOf(f) + ": a " + m[1] + " is raised without refusal: refusalOf(...); no gate fails silently")
  }
}

// ---- report
const open = schemas.flatMap((s) => Object.entries(s.properties).filter(([, p]) => isOpen(p)).map(([n]) => s.id + "#" + n))
const writerKnown = propCount - schemas.flatMap((s) => Object.values(s.properties)).filter((p) => isUndefined(p.writer)).length
console.log("records " + schemas.length + " (" + [...new Set(schemas.map((x) => String(x.owner)))].sort().map((o) => schemas.filter((x) => x.owner === o).length + " owned by " + o).join(", ") + "), properties " + propCount + ", files placed by ownership " + placed)
console.log("properties with one writer " + writerKnown + ", writer UNDEFINED " + (propCount - writerKnown) + ", open (writer or type UNDEFINED): " + open.join(", "))
console.log("elements " + children.length + " (L4 " + children.filter((e) => e.level === 4).length + ", L5 " + children.filter((e) => e.level === 5).length + ") + " + platformWriterDecls.length + " platform writer")
console.log("platform-written properties (exception, not in 1.1.1): " + platformProps.length + " in " + new Set(platformProps.map((x) => x.split("#")[0])).size + " records")
console.log("reads " + reads + " (coarse " + coarse + ", earlier version " + earlier + ", fix applied " + fixed + ", F20 pending " + pending + ", on an UNDEFINED target " + undefTargetReads + "), doc-only reads " + docOnly)
console.log("pointer records " + pointers.length + ", UNDEFINED markers " + [...markers.values()].reduce((a, b) => a + b, 0) + " across " + markers.size + " gap ids: " + [...markers.entries()].sort().map(([k, v]) => k + "x" + v).join(" "))
console.log("scope: catalog " + nCat + ", tenant " + nTen + ", UNDEFINED " + nUnd + " (" + [...scopeGaps.entries()].sort().map(([k, v]) => k + "x" + v).join(" ") + ")")
console.log("stored records " + stored.length + " (catalog " + stored.filter((x) => x.scope === "catalog").length + ", tenant " + stored.filter((x) => x.scope === "tenant").length + "); tenant records whose catalog target is UNDEFINED: " + (tenantGaps.join(", ") || "none"))
console.log("instances checked " + instances)
for (const n of notes) console.log("note: " + n)
if (fails.length) { console.log("FAIL (" + fails.length + ")"); for (const f of fails) console.log("  " + f); process.exit(1) }
console.log("venture + catalog files " + treeFiles.length + " (" + treeFiles.filter((f) => f.endsWith(".json")).length + " json, " + treeFiles.filter((f) => f.endsWith(".md")).length + " md)")
for (const l of completenessLines) console.log(l)
console.log("catalog versions: " + versionSummary.join(", ") + "; version pins checked " + pins)
console.log("PASS " + Array.from({ length: 45 }, (_, i) => "C" + (i + 1)).join(" "))
