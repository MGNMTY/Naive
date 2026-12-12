// Effect Schema for record instances (conventions, decision 1: behaviour from Effect). One source: the stored record schemas.
// A record file is plain data; this module is how code decodes it (report.ts, proxy.ts, template.ts).
import { Schema } from "effect"
import { isUndefined, slugOf, VAULT_REF } from "../model.ts"
import type { PropertySpec, StoredSchema, ValueType, Undefined, Scope } from "../model.ts"
import { stored } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts"

// A sensitive field: the schema accepts only a vault reference, so a raw SSN or account number cannot decode.
export const VaultRef = Schema.String.check(Schema.isPattern(VAULT_REF))

export const valueSchema = (t: ValueType | Undefined): Schema.Codec<unknown, unknown> => {
  if (isUndefined(t)) return Schema.Unknown
  switch (t.kind) {
    case "string": case "pointer": case "date": case "datetime": return Schema.NonEmptyString
    case "number": return Schema.Finite
    case "integer": return Schema.Int
    case "boolean": return Schema.Boolean
    case "enum": return Schema.Literals(t.values)
    case "vault-ref": return VaultRef
    case "list": return Schema.Array(valueSchema(t.of))
    case "object": {
      const fields: Record<string, Schema.Codec<unknown, unknown>> = {}
      for (const [k, ft] of Object.entries(t.fields)) fields[k] = t.optional.includes(k) ? Schema.optionalKey(Schema.NullOr(valueSchema(ft))) : valueSchema(ft)
      return Schema.Struct(fields)
    }
  }
}
// Where a type holds sensitive fields (paths inside the value), so a rejection can name the field.
export const sensitivePaths = (t: ValueType | Undefined, at = ""): readonly string[] => {
  if (isUndefined(t)) return []
  if (t.kind === "vault-ref") return [at || "(value)"]
  if (t.kind === "list") return sensitivePaths(t.of, at + "[]")
  if (t.kind === "object") return Object.entries(t.fields).flatMap(([k, ft]) => sensitivePaths(ft, at ? at + "." + k : k))
  return []
}

const Unwritten = Schema.Struct({ state: Schema.Literal("unwritten") })
export const cellSchema = (p: PropertySpec) =>
  Schema.Union([Unwritten, Schema.Struct({ state: Schema.Literal("written"), value: p.none ? Schema.NullOr(valueSchema(p.type)) : valueSchema(p.type), writer: Schema.NonEmptyString, at: Schema.NonEmptyString })])
const KeyCell = Schema.Union([Unwritten, Schema.Struct({ state: Schema.Literal("written"), value: Schema.NonEmptyString })])

export const storedOf = (kind: string, scope: Scope): StoredSchema => {
  const st = stored.find((x) => slugOf(x.logical) === kind && x.scope === scope)
  if (!st) throw new Error("no stored record " + kind + "." + scope)
  return st
}
// The Schema of one record file of a kind.
export const instanceSchema = (st: StoredSchema) => {
  const props: Record<string, Schema.Codec<unknown, unknown>> = {}
  for (const [n, p] of Object.entries(st.properties)) props[n] = cellSchema(p)
  const keys: Record<string, Schema.Codec<unknown, unknown>> = {}
  for (const k of st.key.kind === "catalog" ? ["id"] : st.key.fields) keys[k] = KeyCell
  return Schema.Struct({
    kind: Schema.Literal(slugOf(st.logical)),
    scope: Schema.Literal(st.scope),
    key: Schema.Struct(keys),
    properties: Schema.Struct(props),
    relationships: Schema.optionalKey(Schema.Array(Schema.Unknown)),
    review: Schema.Record(Schema.String, Schema.Unknown),
  })
}
// The empty record of a kind: every key and part unwritten, no review. What a template builds.
export const emptyOf = (st: StoredSchema): Record<string, unknown> => {
  const key: Record<string, unknown> = {}
  for (const k of st.key.kind === "catalog" ? ["id"] : st.key.fields) key[k] = { state: "unwritten" }
  const properties: Record<string, unknown> = {}
  for (const n of Object.keys(st.properties)) properties[n] = { state: "unwritten" }
  return st.entrySpec ? { kind: slugOf(st.logical), scope: st.scope, key, properties, relationships: [], review: {} } : { kind: slugOf(st.logical), scope: st.scope, key, properties, review: {} }
}
