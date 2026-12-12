// Baseline completeness. A pure function: it reads nothing itself; the caller passes the instances.
//
// complete = every essential record exists and is approved.
// - exists: at least one instance of that stored record that is not the empty scaffolding default.
// - approved: every part written in that instance is approved (review entry approved). A record with nothing written is not approved.
// Undecided records are reported, not counted.
//
// Baseline pin manifest (approved by Torian, Dec 12, 2026, t865u): a baseline records the exact catalog version of every catalog
// record it includes. evaluateBaseline, given a manifest, judges each catalog record at its PINNED version, never at "latest".
// Without a manifest it judges the latest versions: the readiness check for the next, draft baseline.
import type { BaselineDefinition } from "./baseline-1-1-1.ts"
import { VERSIONED_CATALOG } from "../model.ts"

export type InstanceLike = {
  readonly record: string
  readonly key: Readonly<Record<string, { state: string; value?: string }>>
  readonly properties: Readonly<Record<string, { state: string; writer?: string; value?: unknown }>>
  readonly relationships?: readonly Readonly<Record<string, { state: string; writer?: string; value?: unknown }>>[]   // company relationship
  readonly review: Readonly<Record<string, { state: string }>>
  readonly path?: string
  readonly version?: number   // catalog versions (every VERSIONED_CATALOG entity type)
}
export type PinManifest = {
  readonly process: string
  readonly baseline: number | null
  readonly state: "draft" | "sealed"
  readonly pins: Readonly<Record<string, Readonly<Record<string, number>>>>   // catalog record -> entity id -> version
}
export type RecordResult = { readonly record: string; readonly ok: boolean; readonly reasons: readonly string[] }
export type Completeness = { readonly complete: boolean; readonly records: readonly RecordResult[]; readonly undecided: readonly string[]; readonly basis: string }

const isEmpty = (i: InstanceLike) =>
  Object.values(i.key).every((k) => k.state === "unwritten") && Object.values(i.properties).every((c) => c.state === "unwritten") && (i.relationships ?? []).length === 0

export const VERSIONED_CATALOG_RECORDS: readonly string[] = VERSIONED_CATALOG.map((v) => v.record)

// the entity id of a catalog version file: engine/catalog/<dir>/<id>/v<N>.json
export const entityIdOf = (i: InstanceLike): string => (i.key as any)?.id?.value ?? i.path?.split("/").slice(-2, -1)[0] ?? ""

// companies this tenant tracks: a company relationship with at least one entry whose status is not dropped
export function trackedCompanies(instances: readonly InstanceLike[]): Set<string> {
  const tracked = new Set<string>()
  for (const r of instances.filter((i) => i.record === "company-relationship.tenant")) {
    const cid = (r.key as any).companyId
    if (cid?.state !== "written") continue
    if (((r.relationships ?? []) as any[]).some((en) => en.status?.value !== "dropped")) tracked.add(cid.value)
  }
  return tracked
}

const writtenKeys = (instances: readonly InstanceLike[], record: string, field: string): Set<string> =>
  new Set(instances.filter((i) => i.record === record && i.key[field]?.state === "written").map((i) => i.key[field]!.value!))

// The catalog entity ids a tenant's baseline includes, per versioned catalog record. One function, used by completeness and by C17.
// Pass only this tenant's venture instances (plus the catalog).
export function includedCatalogIds(instances: readonly InstanceLike[]): Record<string, Set<string>> {
  const tracked = trackedCompanies(instances)
  const industries = new Set<string>()   // the venture profile's industry pointer (answer R4)
  for (const v of instances.filter((i) => i.record === "venture-profile.tenant")) {
    const c = v.properties["industry"]
    const id = c?.state === "written" ? (c.value as { id?: unknown } | null)?.id : undefined
    if (typeof id === "string") industries.add(id)
  }
  const jurisdictions = new Set<string>()
  for (const j of instances.filter((i) => i.record === "jurisdictions.tenant")) {
    const c = j.properties["jurisdictions[]"]
    if (c?.state === "written" && Array.isArray(c.value)) for (const x of c.value) jurisdictions.add(String(x))
  }
  return {
    "company.catalog": tracked,
    "signals.catalog": tracked,
    "trend.catalog": writtenKeys(instances, "trend-relationship.tenant", "trendId"),
    "demographic-segment.catalog": writtenKeys(instances, "segment-relationship.tenant", "segmentId"),
    "industry.catalog": industries,
    "industry-regulation.catalog": new Set([...industries].flatMap((i) => [...jurisdictions].map((j) => i + "--" + j))),
    "market.catalog": writtenKeys(instances, "market-analysis.tenant", "marketId"),
  }
}

export function evaluateBaseline(b: BaselineDefinition, instances: readonly InstanceLike[], manifest?: PinManifest): Completeness {
  const records: RecordResult[] = []
  const basis = manifest ? "pinned versions of baseline " + b.process + " v" + manifest.baseline : "latest versions (readiness for the next draft baseline)"
  const included = includedCatalogIds(instances)
  for (const e of b.essential) {
    const reasons: string[] = []
    let found = instances.filter((i) => i.record === e.record && !isEmpty(i))
    if (VERSIONED_CATALOG_RECORDS.includes(e.record)) {
      const byId = new Map<string, InstanceLike[]>()
      for (const i of found) { const id = entityIdOf(i); byId.set(id, [...(byId.get(id) ?? []), i]) }
      const want = included[e.record] ?? new Set<string>()
      const ids = [...byId.keys()].filter((id) => want.has(id))
      const chosen: InstanceLike[] = []
      for (const id of ids.sort()) {
        const vs = byId.get(id)!
        if (manifest) {
          const pin = manifest.pins[e.record]?.[id]
          if (pin === undefined) { reasons.push(e.record + " " + id + ": not pinned by the baseline manifest"); continue }
          const v = vs.find((i) => i.version === pin)
          if (!v) { reasons.push(e.record + " " + id + ": pinned version v" + pin + " does not exist"); continue }
          chosen.push(v)
        } else chosen.push(vs.reduce((a, c) => ((c.version ?? 0) > (a.version ?? 0) ? c : a)))
      }
      for (const c of [...want].sort()) if (!byId.has(c)) reasons.push("no " + e.record + " " + c + ", which the venture's records include")
      if (manifest) for (const id of Object.keys(manifest.pins[e.record] ?? {})) if (!byId.has(id)) reasons.push(e.record + " " + id + ": pinned, but no such catalog entity")
      found = chosen
      if (found.length === 0 && reasons.length === 0) reasons.push("does not exist (only the empty scaffolding default, or no instance)")
    } else if (found.length === 0) reasons.push("does not exist (only the empty scaffolding default, or no instance)")
    for (const i of found) {
      const cells = [...Object.values(i.properties), ...(i.relationships ?? []).flatMap((x) => Object.values(x))]
      const writers = new Set(cells.filter((c) => c.state === "written" && c.writer).map((c) => c.writer!))
      const label = (i.path ?? e.record)
      if (writers.size === 0) reasons.push(label + ": nothing written")
      else {
        const unapproved = [...writers].filter((w) => i.review[w]?.state !== "approved")
        if (unapproved.length) reasons.push(label + ": not approved (draft parts: " + unapproved.join(", ") + ")")
      }
    }
    records.push({ record: e.record, ok: reasons.length === 0, reasons })
  }
  return { complete: records.every((r) => r.ok), records, undecided: b.undecided.map((u) => u.record + " (" + u.essential.gap + ")"), basis }
}
