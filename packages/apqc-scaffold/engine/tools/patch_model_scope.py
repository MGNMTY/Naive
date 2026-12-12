
s=open('model.ts').read()
anchor = "export const record = (r: RecordSchema): RecordSchema => r\n"
assert anchor in s
add = r'''
// ---------------------------------------------------------------- catalog and tenant (decision of Dec 12, 2026)
// One shared catalog owned by Naive: each real-world entity exists once. Each tenant has small tenant records
// that reference catalog ids and hold the properties whose value depends on which customer is asking.
export type Scope = "catalog" | "tenant"
export type ScopeOrUndefined = Scope | Undefined
export type ScopeLookup = (recordId: string, property: string) => ScopeOrUndefined | undefined
export type RecordScopeOverride = (recordId: string) => Scope | undefined
export type PointsToLookup = (recordId: string) => RecordId | Undefined | undefined

// A stored record: one logical record split by scope. Properties of UNDEFINED scope are in neither part.
export type StoredSchema = {
  readonly id: string                           // "<slug>.catalog" or "<slug>.tenant"
  readonly logical: RecordId                    // the record as it was before the split
  readonly scope: Scope
  readonly properties: Readonly<Record<string, PropertySpec>>
  readonly unplaced: readonly string[]          // properties whose scope is UNDEFINED
  readonly key: CatalogKey | TenantKey
  readonly pointsTo?: RecordId | Undefined      // tenant only: the catalog record it references
}
export type CatalogKey = { readonly kind: "catalog"; readonly by: string | null | Undefined }
export type TenantKey = { readonly kind: "tenant"; readonly fields: readonly ["tenant", "catalogId"] }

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
  if (Object.keys(ten).length > 0) {
    const target = hasCatalog ? ((slug + ".catalog") as RecordId) : (pointsTo(s.id) ?? undef("T00", "no catalog record is named for this tenant record"))
    out.push({ id: slug + ".tenant", logical: s.id, scope: "tenant", properties: ten, unplaced, key: { kind: "tenant", fields: ["tenant", "catalogId"] }, pointsTo: target })
  }
  return out
}
'''
s = s.replace(anchor, anchor + add, 1)
a = s.index("export type RecordInstance = {")
b = s.index("// What a reader sees")
new = r'''// A key part is itself a cell: unwritten until the record is created. Plain null never means unwritten.
export type KeyCell = { readonly state: "unwritten" } | { readonly state: "written"; readonly value: string }
export type RecordInstance = {
  readonly record: string                       // the stored record id: "<slug>.catalog" or "<slug>.tenant"
  readonly scope: Scope
  readonly key: Readonly<Record<string, KeyCell>>   // catalog: { id }; tenant: { tenant, catalogId }. catalogId is the pointer to the catalog entity
  readonly properties: Readonly<Record<string, Cell>>
  readonly review: Readonly<Partial<Record<Writer, Review>>>
}
export function emptyInstance(s: StoredSchema): RecordInstance {
  const properties: Record<string, Cell> = {}
  for (const k of Object.keys(s.properties)) properties[k] = { state: "unwritten" }
  const key: Record<string, KeyCell> = {}
  if (s.key.kind === "catalog") key["id"] = { state: "unwritten" }
  else { key["tenant"] = { state: "unwritten" }; key["catalogId"] = { state: "unwritten" } }
  return { record: s.id, scope: s.scope, key, properties, review: {} }
}

'''
s = s[:a] + new + s[b:]
open('model.ts','w').write(s)
