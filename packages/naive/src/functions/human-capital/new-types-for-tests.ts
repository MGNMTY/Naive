// What the tests of the agreed record types share (new-types.ts, new-record-types.json): the proposal as data, and the
// check that says in words how a built record type differs from the proposed one. new-types-test.ts proves the check, and
// new-types-acceptance-test.ts runs it on the repository.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Register } from "../../checks/check-document-contents.ts";
import { schemaHasPath, parseFieldPath } from "../../core/field-path.ts";
import { readDataModel } from "../../records/index.ts";
import { type CatalogEntry, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";

export type Closes = { readonly activity: string; readonly item: string; readonly field: string; readonly as: "held" | "partly" | "named" };
export type Proposal = {
  readonly shapes: Shapes; readonly types: readonly CatalogEntry[];
  readonly closes: Readonly<Record<string, readonly Closes[]>>;
  readonly writers: Readonly<Record<string, readonly string[]>>;
  /** Fields a type on main needs besides, by type and path. */
  readonly added: Readonly<Record<string, Readonly<Record<string, Node>>>>;
  /** The references among those fields. */
  readonly added_refs: Readonly<Record<string, readonly Ref[]>>;
  readonly worked_out: readonly { readonly activity: string; readonly item: string }[];
};
export type Item = { readonly state: string; readonly fields: readonly string[]; readonly holder?: string | null; readonly note?: string | null };
export type Node = Readonly<Record<string, unknown>>;

const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
export const proposal = read<Proposal>("./new-record-types.json");
export const register = read<Register>("./document-contents.json");
export const shapes: Shapes = { ...proposal.shapes, ...read<{ readonly shapes: Shapes }>("../../records/lifecycle-shapes.json").shapes };
export const onMain = new Set(readDataModel().records.map((r) => r.id));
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
  if (s["type"] === "object") return Object.fromEntries(Object.entries((s["properties"] ?? {}) as Readonly<Record<string, Node>>).map(([k, v]) => [k, example(v)]));
  if (s["type"] === "array") return [example((s["items"] ?? { type: "string" }) as Node)];
  if (s["type"] === "boolean") return true;
  if (s["type"] === "integer" || s["type"] === "number") return typeof s["minimum"] === "number" ? s["minimum"] : 1;
  if (s["format"] === "date") return "2027-01-15";
  if (s["format"] === "date-time") return "2027-01-15T10:00:00Z";
  if (s["format"] === "uri") return "https://example.test/a";
  const pattern = typeof s["pattern"] === "string" ? s["pattern"] : null;
  if (pattern === null) return "TEST ONLY";
  const fits = ["test-only", "USD", "US", "10:00", "2027-01", "-05:00", "P30D", "11-1011.00", "7.1"].find((v) => new RegExp(pattern).test(v));
  assert.ok(fits !== undefined, `the test has no value for ${pattern}`);
  return fits;
};
const problemsOf = (id: string, schema: unknown, value: unknown): readonly string[] =>
  new Validator(new Map([...registryOf(), [`${id}.schema.json`, schema as Schema]])).validate(value as Json, schema as Schema, `${id}.schema.json`).map((p) => `${p.path}: ${p.message}`);

/** What the acceptance check looks at: the repository, or a build made from the proposal. */
export type World = {
  /** The type as the function's catalog defines it. */
  readonly type: (_id: string) => CatalogEntry | undefined;
  /** The schema its records are held to. */
  readonly schema: (_id: string) => Node | undefined;
  /** The references the data model keeps for it. */
  readonly refs: (_id: string) => readonly Ref[];
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};
export type Ref = { readonly field: string; readonly to: string };

const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);
/** Words for a person, which may be put better without making another type. */
const PROSE = ["title", "description", "$comment", "standard", "why"];
const sorted = (v: unknown): string => (v === undefined ? "nothing" : JSON.stringify(Array.isArray(v) ? v.map((x) => JSON.stringify(x)).toSorted().map((x) => JSON.parse(x) as unknown) : v));
/** Every way one schema differs from another, each with where: a field too few or too many, another type, format, pattern, limit or list of words, and another list of required fields, at any depth. */
export const differences = (want: Node, got: Node, at = ""): readonly string[] => {
  const words = (n: Node): readonly string[] => Object.keys(n).filter((k) => !PROSE.includes(k) && k !== "properties" && k !== "items");
  const fields = (n: Node): Readonly<Record<string, unknown>> => (isNode(n["properties"]) ? n["properties"] : {});
  const here = at || "the record", out = [...new Set([...words(want), ...words(got)])].flatMap((k) => {
    const [a, b] = [want[k], got[k]];
    if (isNode(a) && isNode(b)) return differences({ properties: a }, { properties: b }, `${at}(${k}) `);
    return sorted(a) === sorted(b) ? [] : [`${here}: ${k} is ${sorted(b)}, not ${sorted(a)}`];
  });
  for (const k of new Set([...Object.keys(fields(want)), ...Object.keys(fields(got))])) {
    const a = fields(want)[k], b = fields(got)[k], path = at && !at.endsWith(" ") ? `${at}.${k}` : `${at}${k}`;
    if (!isNode(a) || !isNode(b)) { if (sorted(a) !== sorted(b)) out.push(b === undefined ? `there is no ${path}` : a === undefined ? `${path} is there, and nobody asked for it` : `${path} is ${sorted(b)}, not ${sorted(a)}`); }
    else out.push(...differences(a, b, path));
  }
  const a = want["items"], b = got["items"];
  if (isNode(a) || isNode(b)) out.push(...differences(isNode(a) ? a : {}, isNode(b) ? b : {}, `${at}[]`));
  return out;
};
/** Each reference one list has and the other lacks. */
export const refsDiffer = (want: readonly Ref[], got: readonly Ref[], where: string): readonly string[] => {
  const a = want.map((r) => `${r.field} to ${r.to}`), b = got.map((r) => `${r.field} to ${r.to}`);
  return [...a.filter((r) => !b.includes(r)).map((r) => `${where} lacks the reference ${r}`), ...b.filter((r) => !a.includes(r)).map((r) => `${where} has a reference nobody asked for, ${r}`)];
};
/** The part of a schema a path of plain names leads to, such as `result.watched_by`. */
export const partAt = (schema: Node | undefined, path: string): Node | undefined => path.split(".").reduce<Node | undefined>((n, k) => {
  const fields = n?.["properties"], part = isNode(fields) ? fields[k] : undefined;
  return isNode(part) ? part : undefined;
}, schema);
/** What of a catalog entry is a choice and not prose: its class, lifecycle, folder, decision class and the rest. Its fields are compared through the schema. */
const settings = (t: CatalogEntry): Node => Object.fromEntries(Object.entries(t).filter(([k]) => ![...PROSE, "properties", "required", "refs"].includes(k)));

/** What is still missing or wrong before a type is there and its contents are settled. Empty when it is done. */
export const missing = (want: CatalogEntry, w: World): string[] => {
  const got = w.type(want.id), schema = w.schema(want.id);
  if (!got || !schema) return [`no record type ${want.id} exists`];
  const wanted = JSON.parse(JSON.stringify(schemaOf(want, shapes))) as Node, refs = want.refs ?? [];
  return [
    ...differences({ properties: settings(want) }, { properties: settings(got) }).map((d) => `in the catalog, ${d}`),
    ...differences(wanted, schema).map((d) => `in the schema, ${d}`),
    ...refsDiffer(refs, got.refs ?? [], "the catalog"), ...refsDiffer(refs, w.refs(want.id), "the data model"),
    ...problemsOf(want.id, schema, example(wanted)).map((p) => `it refuses a right record: ${p}`),
    ...(proposal.writers[want.id] ?? []).filter((a) => !w.writes(a).includes(want.id)).map((a) => `${a} does not write it`),
    ...unsettled(want.id, w),
  ];
};
/** The contents a type should settle that the register does not show settled. */
export const unsettled = (id: string, w: World): string[] => closesOf(id).flatMap((c) => {
  const item = w.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
  if (c.as === "named") return item?.holder === id ? [] : [`${at} does not name it as its holder`];
  if (item?.state !== "held" && item?.state !== c.as) return [`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`];
  return item.fields.includes(`${id}.${c.field}`) ? [] : [`${at} is not held by ${c.field}`];
});
