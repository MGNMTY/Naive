// What is still missing before a record type Finance's documents need is there, read by the two tests beside this file.
// A built schema is held to the specified one whole: every field at every depth, what each may hold, what a record may not
// be without, and what it points at. A field that is there by name and takes anything is as missing as one that is not.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Register } from "../../checks/check-document-contents.ts";
import { schemaHasPath, parseFieldPath } from "../../core/field-path.ts";
import { type CatalogEntry, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";

export type Closes = { readonly activity: string; readonly item: string; readonly field: string; readonly as: "held" | "partly" | "named" };
/** One field a record type of main gains: where it goes, everything it may hold, and the records it points at. */
export type Gain = { readonly type: string; readonly field: string; readonly refs: readonly Ref[]; readonly shape: Node };
type Ref = { readonly field: string; readonly to: string };
export type Proposal = {
  readonly shapes: Shapes; readonly types: readonly CatalogEntry[];
  readonly closes: Readonly<Record<string, readonly Closes[]>>;
  readonly writers: Readonly<Record<string, readonly string[]>>;
  readonly fields: readonly { readonly activity: string; readonly item: string; readonly type: string; readonly field: string }[];
  readonly gains: readonly Gain[];
  readonly worked_out: readonly { readonly activity: string; readonly item: string }[];
};
type Item = { readonly state: string; readonly fields: readonly string[]; readonly holder?: string | null; readonly note?: string | null };
export type Node = Readonly<Record<string, unknown>>;

export const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
export const proposal = read<Proposal>("./new-record-types.json");
export const register = read<Register>("./document-contents.json");
export const shapes: Shapes = { ...proposal.shapes, ...read<{ readonly shapes: Shapes }>("../../records/lifecycle-shapes.json").shapes };
export const contentOf = (activity: string, item: string): Item | undefined => register.rows.find((r) => r.activity === activity)?.contents.find((i) => i.item === item);
export const closesOf = (id: string): readonly Closes[] => proposal.closes[id] ?? [];

/** Whether a schema has a path. */
export const has = (schema: unknown, path: string): boolean => {
  const steps = parseFieldPath(path);
  return steps !== null && schemaHasPath(schema as never, steps);
};
/** One record that fills every field of a schema with a test value. */
const example = (s: Node): unknown => {
  if (Array.isArray(s["enum"])) return s["enum"][0] as unknown;
  if (s["type"] === "object") return Object.fromEntries(Object.entries((s["properties"] ?? {}) as Readonly<Record<string, Node>>).slice(0, typeof s["maxProperties"] === "number" ? s["maxProperties"] : undefined).map(([k, v]) => [k, example(v)]));
  if (s["type"] === "array") return [example((s["items"] ?? { type: "string" }) as Node)];
  if (s["type"] === "boolean") return true;
  if (s["type"] === "integer" || s["type"] === "number") return typeof s["minimum"] === "number" ? s["minimum"] : 1;
  if (s["format"] === "date") return "2027-01-15";
  if (s["format"] === "date-time") return "2027-01-15T10:00:00Z";
  if (s["format"] === "uri") return "https://example.test/a";
  const pattern = typeof s["pattern"] === "string" ? s["pattern"] : null;
  if (pattern === null) return "TEST ONLY";
  const fits = ["test-only", "USD", "US", "10:00", "2027-01", "-05:00", "P30D", "11-1011.00", "7.1", "2027", "123456", "12-31", "98XX", "5493001KJTIIGC8Y1R12", "A".repeat(20)].find((v) => new RegExp(pattern).test(v));
  assert.ok(fits !== undefined, `the test has no value for ${pattern}`);
  return fits;
};
const problemsOf = (id: string, schema: unknown, value: unknown): readonly string[] =>
  new Validator(new Map([...registryOf(), [`${id}.schema.json`, schema as Schema]])).validate(value as Json, schema as Schema, `${id}.schema.json`).map((p) => `${p.path}: ${p.message}`);

/** What the acceptance check looks at: the repository, or a build made from the proposal. */
export type World = {
  readonly type: (_id: string) => CatalogEntry | undefined;
  readonly schema: (_id: string) => Node | undefined;
  /** What the data model says of the type: the function that owns it and the records it points at. */
  readonly model: (_id: string) => { readonly function?: string | null | undefined; readonly refs: readonly Ref[] } | undefined;
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};

const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);
/** Only words: a build may say more, and no record is held to them. */
const WORDS = ["description", "title", "$id", "$schema", "x-schema-version"];
/** Lists whose order means nothing. */
const SETS = ["required", "enum"];
const said = (v: unknown): string => JSON.stringify(v) ?? "not there";
/** Where a built schema is not the specified one, by path, read both ways: what it lacks, what it holds otherwise and what it adds. */
export const unlike = (want: unknown, got: unknown, at: string): readonly string[] => {
  if (!isNode(want) || !isNode(got)) return said(want) === said(got) ? [] : [`${at} is ${said(got)} and not ${said(want)}`];
  return [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((k) => {
    const a = want[k], b = got[k];
    if (WORDS.includes(k) && (typeof a === "string" || typeof b === "string")) return [];
    return SETS.includes(k) && Array.isArray(a) && Array.isArray(b) ? unlike(said(a.toSorted()), said(b.toSorted()), `${at}.${k}`) : unlike(a, b, `${at}.${k}`);
  });
};
const refsMissing = (want: readonly Ref[], got: readonly Ref[], id: string): readonly string[] =>
  want.filter((r) => !got.some((x) => x.field === r.field && x.to === r.to)).map((r) => `${id}.${r.field} is no reference to ${r.to}`);

/** What is still missing before a type is there and its contents are settled. Empty when it is done. */
export const missing = (want: CatalogEntry, w: World): readonly string[] => {
  const got = w.type(want.id), schema = w.schema(want.id), model = w.model(want.id);
  if (!got || !schema || !model) return [`no record type ${want.id} exists`];
  const right = example(schemaOf(want, shapes)) as Node, out: string[] = [];
  if (got.data !== want.data) out.push(`its class is ${got.data}, not ${want.data}`);
  if (got.lifecycle !== want.lifecycle) out.push(`its lifecycle is ${String(got.lifecycle)}, not ${String(want.lifecycle)}`);
  if (got.source_role !== want.source_role) out.push(`its source role is ${String(got.source_role)}, not ${String(want.source_role)}`);
  if (model.function !== "finance") out.push(`it belongs to ${model.function ?? "no function"}`);
  out.push(...unlike(schemaOf(want, shapes), schema, want.id), ...refsMissing(want.refs ?? [], model.refs, want.id));
  out.push(...problemsOf(want.id, schema, right).map((p) => `it refuses a right record: ${p}`));
  for (const f of want.required ?? []) if (!problemsOf(want.id, schema, Object.fromEntries(Object.entries(right).filter(([k]) => k !== f))).length) out.push(`it takes a record with no ${f}`);
  if (!problemsOf(want.id, schema, { ...right, not_a_field: "x" }).length) out.push("it takes a field nobody defined");
  out.push(...(proposal.writers[want.id] ?? []).filter((a) => !w.writes(a).includes(want.id)).map((a) => `${a} does not write it`));
  out.push(...unsettled(want.id, w));
  return out;
};
/** The contents a type should settle that the register does not show settled. */
const unsettled = (id: string, w: World): readonly string[] => closesOf(id).flatMap((c) => {
  const item = w.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
  if (c.as === "named") return item?.holder === id ? [] : [`${at} does not name it as its holder`];
  if (item?.state !== "held" && item?.state !== c.as) return [`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`];
  return item.fields.includes(`${id}.${c.field}`) ? [] : [`${at} is not held by ${c.field}`];
});

/** The part of a schema at a path such as `lines[].fixed_asset`. */
export const partAt = (schema: Node | undefined, path: string): Node | undefined => path.split(".").reduce<Node | undefined>((at, step) => {
  const next = isNode(at?.["properties"]) ? at["properties"][step.replace(/\[\]$/, "")] : undefined, inner = step.endsWith("[]") && isNode(next) ? next["items"] : next;
  return isNode(inner) ? inner : undefined;
}, schema);
/** Whether a field a content rests on is the gained field or a part of it. */
const covers = (g: Gain, type: string, field: string): boolean => g.type === type && (field === g.field || field.startsWith(`${g.field}.`) || field.startsWith(`${g.field}[]`));
export const gainOf = (type: string, field: string): Gain | undefined => proposal.gains.find((g) => covers(g, type, field));
/** What is still missing before a record type of main holds one more field and the register shows the content on it. */
export const missingGain = (f: Proposal["fields"][number], w: World): readonly string[] => {
  const g = gainOf(f.type, f.field), schema = w.schema(f.type), i = w.content(f.activity, f.item);
  if (!g) return [`nothing says what ${f.type}.${f.field} holds`];
  const part = partAt(schema, g.field), out = part ? [...unlike(g.shape, part, `${g.type}.${g.field}`), ...refsMissing(g.refs, w.model(f.type)?.refs ?? [], f.type)] : [`${g.type} has no ${g.field}`];
  if (i?.holder !== f.type && !i?.fields.includes(`${f.type}.${f.field}`)) out.push(`the register does not show it on ${f.type}.${f.field}`);
  return out;
};
