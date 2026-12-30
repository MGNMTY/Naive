// What a record type Assets needs still lacks, or has otherwise than specified. Everything it looks at is handed in, so the
// same check judges what is in this repository (./needed-types-test.ts) and a made-up build of it (./needed-types-faults-test.ts).
// The comparison of a built schema with the specified one follows Marketing and Sales' record-types-to-come/faults-for-tests.ts.
import { readFileSync } from "node:fs";
import { dataModelEntryOf, schemaOf, type CatalogEntry, type Shapes } from "../../records/record-catalog.ts";
import { registryOf, Validator, type Json } from "../../records/validate.ts";
import { FIXED_ASSET_GAINS, MAINTENANCE_PLAN_GAINS, type Closes, type Needed } from "./needed-types.ts";
import { CAPITAL_LINE_FIELDS, ENTRIES, FIXED_ASSET_FIELDS, WAITING } from "./needed-types-catalog.ts";

export type Fragment = Readonly<Record<string, unknown>>;
export type Content = { readonly item: string; readonly state: string; readonly note?: string; readonly holder?: string | null; readonly fields: readonly string[] };
export type Row = { readonly activity: string; readonly contents: readonly Content[] };
export type Entry = { readonly id: string; readonly refs?: readonly { readonly field: string; readonly to: string }[]; readonly [k: string]: unknown };
/** A build to judge. */
export type World = {
  readonly model: readonly Entry[];
  readonly schema: (_type: string) => Fragment | null;
  /** The types an activity's element lists as an output, with a name that is only owed left out. */
  readonly outputs: (_activity: string) => readonly string[];
  readonly rows: readonly Row[];
  /** The filled test record the Postgres test writes, if there is one. */
  readonly filled: (_type: string) => Json | undefined;
};

const isMap = (v: unknown): v is Fragment => typeof v === "object" && v !== null && !Array.isArray(v);
export const SHAPES: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes;
export const entryOf = (type: string): CatalogEntry => { const e = ENTRIES.find((x) => x.id === type); if (!e) throw new Error(`${type} is not written out in needed-types-catalog.ts`); return e; };

/** Every field path a schema defines, with its fragment: `a.b` inside an object and `a[].b` inside a line of a list. */
export const fieldsOf = (schema: Fragment, at = ""): readonly (readonly [string, Fragment])[] => {
  const props = isMap(schema["properties"]) ? schema["properties"] : {};
  return Object.entries(props).flatMap(([k, v]) => {
    if (!isMap(v)) return [];
    const path = at ? `${at}.${k}` : k, items = v["items"];
    return [[path, v] as const, ...fieldsOf(v, path), ...(isMap(items) ? fieldsOf(items, `${path}[]`) : [])];
  });
};
/** Where two fragments differ, both ways: a part that is missing, one that is there and not specified, and one with another value. Only descriptions may differ. */
export const differences = (want: unknown, got: unknown, at: string): readonly string[] => {
  if (isMap(want) && isMap(got)) return [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((k) => {
    if (k === "description" && typeof (want[k] ?? got[k]) === "string") return [];
    if (!(k in got)) return [`${at}.${k} is not there`];
    if (!(k in want)) return [`${at}.${k} is there and is not specified`];
    return differences(want[k], got[k], `${at}.${k}`);
  });
  // The order of the fields demanded and of the values allowed says nothing.
  const sorted = (v: unknown): string => JSON.stringify(Array.isArray(v) && /\.(required|enum)$/.test(at) ? v.map((x) => JSON.stringify(x)).toSorted() : v) ?? "nothing";
  if (Array.isArray(want) && Array.isArray(got) && want.some(isMap) && want.length === got.length) return want.flatMap((w, n) => differences(w, got[n], `${at}[${n}]`));
  return sorted(want) === sorted(got) ? [] : [`${at} is ${JSON.stringify(got)} and not ${JSON.stringify(want)}`];
};

/** Why a record is not one a schema takes. */
export const refusals = (type: string, schema: Fragment, record: Json): readonly string[] =>
  new Validator(new Map<string, unknown>([...registryOf(), [`${type}.schema.json`, schema]]) as never).validate(record as never, schema as never, `${type}.schema.json`).map((p) => `${p.path}: ${p.message}`);

/** Whether a record gives a value at a field path. */
const gives = (v: unknown, path: string): boolean => {
  const [head = "", ...rest] = path.split("."), key = head.replace("[]", ""), x = isMap(v) ? v[key] : undefined;
  if (x === undefined || x === null) return false;
  return !rest.length ? true : Array.isArray(x) ? x.some((y) => gives(y, rest.join("."))) : gives(x, rest.join("."));
};

const closed = (type: string, writers: readonly string[] | null, closes: readonly Closes[], w: World): readonly string[] => closes.flatMap((c) => {
  const at = w.rows.find((r) => r.activity === c.activity)?.contents.find((x) => x.item === c.item);
  const names = c.fields.every((f) => at?.fields.includes(`${type}.${f}`));
  // The whole of a content this type holds in part is held only beside a field of another record its activity writes.
  const beside = c.part === true && at?.state === "held" && at.fields.some((f) => !f.startsWith(`${type}.`));
  const held = names && (at?.state === (c.part ? "partly" : "held") || beside);
  const good = writers === null ? held || at?.holder === type : writers.includes(c.activity) ? held : at?.holder === type;
  return good ? [] : [`${c.activity} "${c.item}" is not ${c.part ? "partly held" : "held"} by ${c.fields.map((f) => `${type}.${f}`).join(", ")}`];
});

/** What a needed type still lacks, or has otherwise. Empty once it is built to its specification. */
export const missingOf = (t: Needed, w: World): readonly string[] => {
  const e = entryOf(t.type), out: string[] = [], built = w.model.find((r) => r.id === t.type), schema = w.schema(t.type);
  if (!built) out.push(`${t.type} is not in the data model`);
  else {
    const want = dataModelEntryOf(e, "assets", "operations");
    for (const k of ["function", "level", "data", "schema", "writer", "route", "catalog", "decision_class", "source_role"]) if (built[k] !== want[k]) out.push(`its data model entry says ${k} is ${JSON.stringify(built[k]) ?? "nothing"} and not ${JSON.stringify(want[k]) ?? "nothing"}`);
    const owed = [...e.refs ?? [], ...WAITING.filter((x) => x.type === t.type && w.model.some((r) => r.id === x.to))], has = built.refs ?? [];
    for (const r of owed) if (!has.some((x) => x.field === r.field && x.to === r.to)) out.push(`${r.field} is no reference to ${r.to}`);
    for (const r of has) if (!owed.some((x) => x.field === r.field && x.to === r.to)) out.push(`${r.field} is a reference to ${r.to} that is not specified`);
  }
  if (!schema) out.push(`${t.type} has no schema, so the door refuses it and it has no table`);
  else {
    out.push(...differences(schemaOf(e, SHAPES), schema, t.type));
    const filled = w.filled(t.type);
    if (filled === undefined) out.push("test-records.ts holds no filled record of it, so the Postgres test does not write one");
    else {
      out.push(...refusals(t.type, schema, filled).map((p) => `its filled test record is refused at ${p}`));
      for (const f of new Set(t.closes.flatMap((c) => c.fields))) if (!gives(filled, f)) out.push(`its filled test record gives no ${f}`);
    }
  }
  for (const a of t.writers) if (!w.outputs(a).includes(t.type)) out.push(`${a} does not list it as an output, or still owes it`);
  return [...out, ...closed(t.type, t.writers, t.closes, w)];
};
/** What fixed-asset still lacks of the fields it gains, or has otherwise. */
export const missingOfFixedAsset = (w: World): readonly string[] => {
  const schema = w.schema("fixed-asset"), props = isMap(schema?.["properties"]) ? schema["properties"] : {};
  const out = Object.entries(FIXED_ASSET_FIELDS).flatMap(([k, v]) => k in props ? differences(v, props[k], `fixed-asset.${k}`) : [`fixed-asset has no ${k}`]);
  const filled = w.filled("fixed-asset");
  if (schema && filled !== undefined) { out.push(...refusals("fixed-asset", schema, filled)); for (const f of Object.keys(FIXED_ASSET_GAINS.fields)) if (!gives(filled, f)) out.push(`the filled fixed-asset gives no ${f}`); }
  return [...out, ...closed("fixed-asset", null, FIXED_ASSET_GAINS.closes, w)];
};

/** What a planned purchase in the maintenance plan still lacks of the fields it gains, or has otherwise. */
export const missingOfMaintenancePlan = (w: World): readonly string[] => {
  const has = new Map(fieldsOf(w.schema("maintenance-plan") ?? {})), refs = w.model.find((r) => r.id === "maintenance-plan")?.refs ?? [], filled = w.filled("maintenance-plan");
  return [
    ...Object.entries(CAPITAL_LINE_FIELDS).flatMap(([k, v]) => { const path = `capital_lines[].${k}`, got = has.get(path); return [...got ? differences(v, got, path) : [`maintenance-plan has no ${path}`], ...gives(filled, path) ? [] : [`the filled maintenance-plan gives no ${path}`]]; }),
    ...MAINTENANCE_PLAN_GAINS.refs.filter((r) => !refs.some((x) => x.field === r.field && x.to === r.to)).map((r) => `${r.field} is no reference to ${r.to}`),
    ...closed("maintenance-plan", null, MAINTENANCE_PLAN_GAINS.closes, w),
  ];
};

/** A record with every field of a schema filled in, TEST ONLY. */
export const sampleOf = (s: Fragment): Json => {
  const all = Array.isArray(s["enum"]) ? s["enum"] as Json[] : null;
  if (all) return all[0] ?? null;
  if (s["const"] !== undefined) return s["const"] as Json;
  const type = Array.isArray(s["type"]) ? s["type"][0] as unknown : s["type"], props = s["properties"], items = s["items"];
  if (type === "object" || isMap(props)) return Object.fromEntries(Object.entries(isMap(props) ? props : {}).filter((x): x is [string, Fragment] => isMap(x[1])).map(([k, v]) => [k, sampleOf(v)]));
  if (type === "array") return Array.from({ length: Math.max(1, Number(s["minItems"] ?? 1)) }, () => isMap(items) ? sampleOf(items) : "TEST");
  if (type === "boolean") return true;
  if (type === "integer" || type === "number") return Math.max(1, Number(s["minimum"] ?? 1));
  if (s["format"] === "date") return "2026-12-26";
  if (s["format"] === "date-time") return "2026-12-26T09:00:00Z";
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"]) : /./, word = ["TEST", "test-1", "USD", "09:00", "2026-12", "P1M"].find((x) => pattern.test(x));
  if (word === undefined) throw new Error(`no test value fits ${String(pattern)}`);
  return word;
};
