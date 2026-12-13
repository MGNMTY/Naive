// Shared model for the 1.1.1 scaffold. Design only. Erasable TypeScript only, so Node runs it directly.
//
// One schema, many instances. The schema says which properties exist, their types and their one writer.
// An instance says, per property, whether anything has been written. Three states stay apart:
//   UNWRITTEN  instance only. Nothing has written it yet. The scaffolding default.
//   NULL       instance only. A writer ran and the answer is "none" (value: null).
//   UNDEFINED  schema only. A design gap (no known writer or type). It is never in instance data.

// ---------------------------------------------------------------- UNDEFINED (schema only)
export type Undefined = { readonly undefined: true; readonly gap: string; readonly why: string; readonly candidate?: string }
export function undef(gap: string, why: string, candidate?: string): Undefined {
  return candidate === undefined ? { undefined: true, gap, why } : { undefined: true, gap, why, candidate }
}
export function isUndefined(x: unknown): x is Undefined {
  return typeof x === "object" && x !== null && (x as { undefined?: unknown }).undefined === true
}

// ---------------------------------------------------------------- ids
export type L4Id = "1.1.1.1" | "1.1.1.2" | "1.1.1.3" | "1.1.1.4" | "1.1.1.5" | "1.1.1.6" | "1.1.1.7" | "1.1.1.8" | "1.1.1.9" | "1.1.1.10"
export type L5Id = "1.1.1.1.N1"
export type ElementId = "1.1.1" | L4Id | L5Id
export type PlatformWriter = "platform:signal-projector" | "platform:error-boundary"
export type CatalogWriter = "naive.catalog-writer"   // Naive maintains the shared catalog; no customer activity writes it
// A process outside the pilot may write a part too (external-writers.ts); the checker (C2) tells a declared one from a typo.
export type ProcessId = `${number}.${number}` | `${number}.${number}.${number}` | `${number}.${number}.${number}.${number}`
export type Writer = L4Id | L5Id | ProcessId | PlatformWriter | CatalogWriter          // an L3 never writes: its activities and tasks do
export type RecordId = `${string}/${string}`

// ---------------------------------------------------------------- value types (what a written value must look like)
export type ValueType =
  | { readonly kind: "string" } | { readonly kind: "number" } | { readonly kind: "integer" } | { readonly kind: "boolean" }
  | { readonly kind: "date" } | { readonly kind: "datetime" }
  | { readonly kind: "enum"; readonly values: readonly string[]; readonly rest?: Undefined }
  | { readonly kind: "list"; readonly of: ValueType }                       // a written list is never empty: "none" is NULL
  | { readonly kind: "object"; readonly fields: Readonly<Record<string, ValueType | Undefined>>; readonly optional: readonly string[] }
  | { readonly kind: "pointer"; readonly target: RecordId | Undefined }      // the value is the key of the pointed-to instance
  | { readonly kind: "vault-ref" }   // SENSITIVE (conventions, decision 7c): the tree holds only a reference into an external vault, never the value
export const str = (): ValueType => ({ kind: "string" })
export const num = (): ValueType => ({ kind: "number" })
export const int = (): ValueType => ({ kind: "integer" })
export const bool = (): ValueType => ({ kind: "boolean" })
export const date = (): ValueType => ({ kind: "date" })
export const datetime = (): ValueType => ({ kind: "datetime" })
export const enumOf = (values: readonly string[], rest?: Undefined): ValueType => (rest ? { kind: "enum", values, rest } : { kind: "enum", values })
export const list = (of: ValueType): ValueType => ({ kind: "list", of })
export const obj = (fields: Readonly<Record<string, ValueType | Undefined>>, optional: readonly string[] = []): ValueType => ({ kind: "object", fields, optional })
export const ptr = (target: RecordId | Undefined): ValueType => ({ kind: "pointer", target })
// A sensitive field (SSN, health, bank details, tax ids): the type is the mark. Its value is only a vault reference.
export const vaultRef = (): ValueType => ({ kind: "vault-ref" })
export const VAULT_REF = /^vault:\/\/[a-z0-9][a-z0-9._-]*(\/[A-Za-z0-9._-]+)+$/
// Obvious raw sensitive values, named so a rejection says what it saw (never the value itself).
export const RAW_SENSITIVE: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: "a US SSN", re: /^\d{3}-?\d{2}-?\d{4}$/ },
  { name: "a US EIN", re: /^\d{2}-?\d{7}$/ },
  { name: "a bank routing number", re: /^\d{9}$/ },
  { name: "a card number", re: /^(\d[ -]?){13,19}$/ },
  { name: "an IBAN", re: /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/ },
]
export const rawSensitiveKind = (v: unknown): string | null => (typeof v === "string" ? RAW_SENSITIVE.find((x) => x.re.test(v.replace(/\s/g, "")))?.name ?? "a raw value" : "a raw value")

// ---------------------------------------------------------------- the schema
export type PropertySpec = {
  readonly type: ValueType | Undefined          // UNDEFINED: nobody can write a valid value yet
  readonly writer: Writer | WriterByRole | WriterByCategory | Undefined   // exactly one writer, or UNDEFINED; or, inside a role-keyed entry, one writer per role; or, on a trend relationship, one writer per trend category
  readonly none: boolean                        // may the writer answer "none" (NULL)? false for identity
  readonly gaps?: readonly Undefined[]          // other open aspects; the property is still writable
  readonly note?: string
}
// const type parameters keep literal ids, owners and writers, so the type-level write gate (engine/effect/writers.ts) can read them
export const prop = <const P extends PropertySpec>(p: P): P => p
export type RecordSchema = {
  readonly id: RecordId
  readonly name: string
  readonly owner: string | Undefined            // an L2 process group id ("1.1") or "venture"; the checker (C24) requires one of these
  readonly ownerStatus: string | null           // as merged.json reports it: decided, declared, proposed, ...
  readonly route: string | Undefined
  readonly keyedBy: string | null | Undefined   // the property that keys an instance; null: one instance per venture
  readonly propertiesUndefined?: Undefined      // the property list itself is incomplete
  readonly properties: Readonly<Record<string, PropertySpec>>
}
export const record = <const R extends RecordSchema>(r: R): R => r

// ---------------------------------------------------------------- roles (decision of Dec 12, 2026; settles D1/T08)
// "Competitor" and "substitute" are roles in a relationship between one of the tenant's products and a company,
// not entity types. The catalog has one entity, company, with no role. The tenant has one relationship record per company,
// holding relationships[]: one entry per tenant product, keyed by (product, company).
export const ROLES = ["competitor", "substitute"] as const
export type Role = (typeof ROLES)[number]
// A property inside an entry: exactly one writer for each role. The entry's role picks the writer, so each cell still has one writer.
export type WriterByRole = { readonly byRole: Readonly<Record<Role, Writer>> }
// A property of a trend relationship: one writer per trend category, read from the pinned catalog trend version (T02 closed).
export type WriterByCategory = { readonly byCategory: Readonly<Record<string, Writer>> }
export const byRole = (competitor: Writer, substitute: Writer): WriterByRole => ({ byRole: { competitor, substitute } })
export const isByRole = (w: unknown): w is WriterByRole => typeof w === "object" && w !== null && "byRole" in w
export const isByCategory = (w: unknown): w is WriterByCategory => typeof w === "object" && w !== null && "byCategory" in w
// The writer of a cell, given the role of the entry it sits in (null outside an entry). UNDEFINED if it cannot be resolved.
export function writerFor(w: Writer | WriterByRole | WriterByCategory | Undefined, role: Role | null, category: string | null = null): Writer | Undefined {
  if (isByCategory(w)) return category === null ? undef("T02", "writer depends on the trend category, but no category is given") : (w.byCategory[category] ?? undef("T02", "unknown trend category " + category))
  if (isUndefined(w)) return w
  if (!isByRole(w)) return w
  return role === null ? undef("R04", "writer depends on the role, but no role is given") : w.byRole[role]
}
// Every writer named by a writer spec.
export const writersOf = (w: Writer | WriterByRole | WriterByCategory | Undefined): readonly Writer[] => (isUndefined(w) ? [] : isByCategory(w) ? Object.values(w.byCategory) : isByRole(w) ? ROLES.map((r) => w.byRole[r]) : [w])

export type EntrySpec = {
  readonly name: string                          // "relationships[]"
  readonly keyedBy: readonly string[]            // ["against", "company"]: (product, company); company is the record's companyId
  readonly roleField: string                     // "role"
  readonly roles: readonly Role[]
  readonly againstTarget: RecordId | Undefined   // the tenant's product list that "against" points at
  readonly properties: Readonly<Record<string, PropertySpec>>
}

// ---------------------------------------------------------------- catalog and tenant (decision of Dec 12, 2026)
// One shared catalog owned by Naive: each real-world entity exists once. Each tenant has small tenant records
// that reference catalog ids and hold the properties whose value depends on which customer is asking.
export type Scope = "catalog" | "tenant"
export type ScopeOrUndefined = Scope | Undefined
export type ScopeLookup = (recordId: string, property: string) => ScopeOrUndefined | undefined
export type RecordScopeOverride = (recordId: string) => Scope | undefined
// null = a venture-wide tenant record with no catalog pointer (comparison-dimensions, jurisdictions; T05 closed)
export type PointsToLookup = (recordId: string) => RecordId | Undefined | null | undefined

// A stored record: one logical record split by scope. Properties of UNDEFINED scope are in neither part.
export type StoredSchema = {
  readonly id: string                           // "<slug>.catalog" or "<slug>.tenant"
  readonly logical: RecordId                    // the record as it was before the split
  readonly scope: Scope
  readonly properties: Readonly<Record<string, PropertySpec>>
  readonly unplaced: readonly string[]          // properties whose scope is UNDEFINED
  readonly key: CatalogKey | TenantKey
  readonly pointsTo?: RecordId | Undefined | null   // tenant only: the catalog record it references; null = venture-wide, no catalog pointer
  readonly entrySpec?: EntrySpec                  // tenant only: a list of role-keyed entries (company relationship)
}
export type CatalogKey = { readonly kind: "catalog"; readonly by: string | null | Undefined }
// The pointer field of each tenant record that points at one catalog entity. A venture-wide record is keyed by tenant alone.
export const TENANT_POINTER_FIELD: Readonly<Record<string, string>> = {
  "1.1/company-relationship": "companyId",
  "1.1/trend-relationship": "trendId",
  "1.1/segment-relationship": "segmentId",
  "1.1/market-analysis": "marketId",
}
export type TenantKey = { readonly kind: "tenant"; readonly fields: readonly ["tenant"] | readonly ["tenant", string] }

export function splitByScope(s: RecordSchema, scopeOf: ScopeLookup, override: RecordScopeOverride, pointsTo: PointsToLookup): StoredSchema[] {
  const slug = slugOf(s.id)
  const cat: Record<string, PropertySpec> = {}, ten: Record<string, PropertySpec> = {}, unplaced: string[] = []
  for (const [name, p] of Object.entries(s.properties)) {
    const sc = scopeOf(s.id, name)
    if (sc === "catalog") cat[name] = p
    else if (sc === "tenant") ten[name] = p
    else unplaced.push(name)
  }
  const out: StoredSchema[] = []
  const names = Object.keys(s.properties)
  const ov = override(s.id)
  const hasCatalog = Object.keys(cat).length > 0 || (names.length === 0 && ov === "catalog")
  if (hasCatalog) out.push({ id: slug + ".catalog", logical: s.id, scope: "catalog", properties: cat, unplaced, key: { kind: "catalog", by: s.keyedBy } })
  if (Object.keys(ten).length > 0 || (names.length === 0 && ov === "tenant")) {
    const named = pointsTo(s.id)
    if (!hasCatalog && named === null) {
      // venture-wide: keyed by tenant alone, no catalog pointer
      out.push({ id: slug + ".tenant", logical: s.id, scope: "tenant", properties: ten, unplaced, key: { kind: "tenant", fields: ["tenant"] }, pointsTo: null })
      return out
    }
    const target = hasCatalog ? ((slug + ".catalog") as RecordId) : (named ?? undef("T00", "no catalog record is named for this tenant record"))
    const ptrField = TENANT_POINTER_FIELD[s.id] ?? "catalogId"
    out.push({ id: slug + ".tenant", logical: s.id, scope: "tenant", properties: ten, unplaced, key: { kind: "tenant", fields: ["tenant", ptrField] }, pointsTo: target })
  }
  return out
}

// A property is UNDEFINED (cannot be written yet) when its writer or its type is UNDEFINED.
export const isOpen = (p: PropertySpec): boolean => isUndefined(p.writer) || isUndefined(p.type)

// ---------------------------------------------------------------- the instance
export type IsoDateTime = string
export type Cell =
  | { readonly state: "unwritten" }
  | { readonly state: "written"; readonly value: unknown | null; readonly writer: Writer; readonly at: IsoDateTime }   // value null = none
// Review is a second axis with a second writer (the approval policy), so it is not in the cell.
// One entry per writer of the record: the "part" that approval-per-part approves.
export type Review = { readonly state: "draft" } | { readonly state: "approved"; readonly by: string; readonly at: IsoDateTime }
export const slugOf = (id: string): string => id.slice(id.indexOf("/") + 1)
// A key part is itself a cell: unwritten until the record is created. Plain null never means unwritten.
export type KeyCell = { readonly state: "unwritten" } | { readonly state: "written"; readonly value: string }
export type RecordInstance = {
  readonly record: string                       // the stored record id: "<slug>.catalog" or "<slug>.tenant"
  readonly scope: Scope
  readonly key: Readonly<Record<string, KeyCell>>   // catalog: { id }; tenant: { tenant, catalogId }. catalogId is the pointer to the catalog entity
  readonly properties: Readonly<Record<string, Cell>>
  readonly relationships?: readonly Readonly<Record<string, Cell>>[]   // company relationship only: relationships[],: one entry per tenant product
  readonly review: Readonly<Partial<Record<Writer, Review>>>
}
export function emptyInstance(s: StoredSchema): RecordInstance {
  const properties: Record<string, Cell> = {}
  for (const k of Object.keys(s.properties)) properties[k] = { state: "unwritten" }
  const key: Record<string, KeyCell> = {}
  if (s.key.kind === "catalog") key["id"] = { state: "unwritten" }
  else for (const k of s.key.fields) key[k] = { state: "unwritten" }
  if (s.entrySpec) return { record: s.id, scope: s.scope, key: { tenant: { state: "unwritten" }, companyId: { state: "unwritten" } }, properties, relationships: [], review: {} }
  return { record: s.id, scope: s.scope, key, properties, review: {} }
}

// What a reader sees for one property. VALUE is the ordinary case.
export type PropertyView = "UNDEFINED" | "UNWRITTEN" | "NULL" | "VALUE"
export function viewState(spec: PropertySpec, cell: Cell): PropertyView {
  if (isOpen(spec)) return "UNDEFINED"
  if (cell.state === "unwritten") return "UNWRITTEN"
  return cell.value === null ? "NULL" : "VALUE"
}
// A downstream reader takes only approved parts (doc 5d). Anything else reads as not available.
export type Readable = { readonly available: false } | { readonly available: true; readonly value: unknown | null }
export function readable(inst: RecordInstance, name: string): Readable {
  const c = inst.properties[name]
  if (c === undefined || c.state === "unwritten") return { available: false }
  const r = inst.review[c.writer]
  return r !== undefined && r.state === "approved" ? { available: true, value: c.value } : { available: false }
}

// ---------------------------------------------------------------- does a written value fit its type?
export function conforms(v: unknown, t: ValueType | Undefined, path = "value"): string | null {
  if (v === null || v === undefined) return path + ": null inside a value; use NULL on the whole property or mark the field optional"
  if (isUndefined(t)) return null
  switch (t.kind) {
    case "string": return typeof v === "string" && v.length > 0 ? null : path + ": expected a non-empty string"
    case "number": return typeof v === "number" && Number.isFinite(v) ? null : path + ": expected a number"
    case "integer": return Number.isInteger(v) ? null : path + ": expected an integer"
    case "boolean": return typeof v === "boolean" ? null : path + ": expected a boolean"
    case "date": return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? null : path + ": expected YYYY-MM-DD"
    case "datetime": return typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v) ? null : path + ": expected an ISO date-time"
    case "enum": return typeof v === "string" && t.values.includes(v) ? null : path + ": expected one of " + t.values.join(" | ")
    case "pointer": return typeof v === "string" && v.length > 0 ? null : path + ": expected the key of the pointed-to instance"
    case "vault-ref": return typeof v === "string" && VAULT_REF.test(v) ? null : path + ": a sensitive field holds only a vault reference (vault://...), but it holds " + rawSensitiveKind(v)
    case "list": {
      if (!Array.isArray(v) || v.length === 0) return path + ": a list must be non-empty (none is NULL)"
      for (let i = 0; i < v.length; i++) { const e = conforms(v[i], t.of, path + "[" + i + "]"); if (e) return e }
      return null
    }
    case "object": {
      if (typeof v !== "object" || Array.isArray(v)) return path + ": expected an object"
      const o = v as Record<string, unknown>
      for (const k of Object.keys(o)) if (!(k in t.fields)) return path + "." + k + ": not a field"
      for (const [k, ft] of Object.entries(t.fields)) {
        const present = o[k] !== undefined && o[k] !== null
        if (!present) { if (t.optional.includes(k)) continue; return path + "." + k + ": required" }
        const e = conforms(o[k], ft, path + "." + k); if (e) return e
      }
      return null
    }
  }
}

// ---------------------------------------------------------------- elements
export type Read = {
  readonly record: RecordId
  readonly properties: readonly string[] | "*"      // "*": the whole record (coarse)
  readonly coarse?: true
  readonly version?: "earlier"                      // reads what an earlier run wrote, so it is not a loop
  readonly fix?: string                             // F1 to F19: the narrowing fix already applied
  readonly pending?: string                         // F20: pending Torian, not applied
  readonly aliasedFrom?: string                     // merged.json aliased this read from an unowned target
  readonly evidence: string                         // merged.json status ladder, or doc:e2e
  readonly note?: string
}
export type Write = { readonly record: RecordId; readonly properties: readonly string[] | Undefined }
export type ElementDecl = {
  readonly id: L4Id | L5Id | PlatformWriter | CatalogWriter
  readonly pcf: number | null
  readonly name: string
  readonly level: 4 | 5 | "platform"
  readonly parent: ElementId | null
  readonly origin: "apqc" | "naive" | "platform"
  readonly writes: readonly Write[]
  readonly reads: readonly Read[]
  readonly external: readonly ("external-world" | "founder")[]
  readonly undefinedReads: readonly Undefined[]
  readonly docOnlyReads?: readonly Read[]           // in the 1.1.1 doc, absent from merged.json: flagged, not part of the derived graph
}
export const defineElement = <const E extends ElementDecl>(e: E): E => e
export type L3Decl = {
  readonly id: "1.1.1"; readonly pcf: number; readonly name: string; readonly level: 3; readonly parent: "1.1"; readonly origin: "apqc"
  readonly platformWriters: readonly PlatformWriter[]
  readonly catalogWriters?: readonly CatalogWriter[]
}
export const defineL3 = (e: L3Decl): L3Decl => e

// Records outside the schemas, one hop out. Pointers only.
export type PointerRecord = {
  readonly id: RecordId
  readonly name: string
  readonly route: string | Undefined
  readonly owner: string | Undefined
  readonly ownerStatus: string | null
  readonly properties: readonly string[] | "*" | Undefined   // "*": its owner declared the whole record and listed none
  readonly readBy: readonly string[]
  readonly writtenBy1_1_1: readonly { readonly element: string; readonly properties: readonly string[] }[]
}

// ---------------------------------------------------------------- versioned catalog (snapshot design, agreed Dec 12, 2026)
// A catalog company is append-only: each change is a new version file, engine/catalog/companies/<id>/v<N>.json,
// and an existing version file is never edited. Each version carries the sha256 of the previous version file (a hash chain),
// and versions.lock.json anchors the chain tip, so an edit to any sealed version is detectable.
export type CompanyVersion = RecordInstance & {
  readonly version: number
  readonly previous_sha256: string | null       // sha256 of the v<N-1>.json file bytes; null for v1
}
export type VersionsLock = {
  readonly companies: Readonly<Record<string, { readonly latest: number; readonly tip_sha256: string }>>
}

// ---------------------------------------------------------------- every versioned catalog entity type (one machinery: C13, C14, C15, C17)
// Each lives in engine/catalog/<dir>/<id>/v<N>.json, has a section <dir> in versions.lock.json, and is written only by naive.catalog-writer.
export type VersionedCatalog = { readonly dir: string; readonly record: string; readonly logical: RecordId }
export const VERSIONED_CATALOG: readonly VersionedCatalog[] = [
  { dir: "companies", record: "company.catalog", logical: "1.1/company" },
  { dir: "trends", record: "trend.catalog", logical: "1.1/trend" },
  { dir: "segments", record: "demographic-segment.catalog", logical: "1.1/demographic-segment" },
  { dir: "signals", record: "signals.catalog", logical: "1.1/signals" },
  { dir: "industries", record: "industry.catalog", logical: "1.1/industry" },
  { dir: "industry-regulations", record: "industry-regulation.catalog", logical: "1.1/industry-regulation" },
  { dir: "markets", record: "market.catalog", logical: "1.1/market" },
]
