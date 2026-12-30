// What it takes for a record type or a field of the proposal (new-record-types.ts) to be there. new-types-test.ts shows that
// a right build passes and wrong ones do not, and new-types-acceptance-test.ts asks it of the repository.
import { readFileSync } from "node:fs";
import type { Register } from "../../checks/check-document-contents.ts";
import { parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { type Catalog, type CatalogEntry, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { type Adds, type Closes, type Place, type Proposal, proposal } from "./new-record-types.ts";

export type Item = { readonly state: string; readonly fields: readonly string[]; readonly holder?: string | null; readonly note?: string | null };
export type Node = Readonly<Record<string, unknown>>;

const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
export const register = read<Register>("./document-contents.json");
export const built = read<Catalog>("./record-types.json").types;
export const shapes: Shapes = { ...proposal.shapes, ...read<{ readonly shapes: Shapes }>("../../records/lifecycle-shapes.json").shapes };
export const contentOf = (activity: string, item: string): Item | undefined => register.rows.find((r) => r.activity === activity)?.contents.find((i) => i.item === item);
export const closesOf = (id: string): readonly Closes[] => proposal.closes[id] ?? [];
export const named = (p: Place): string => `${p.activity} ${p.item}`;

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
  const fits = ["test-only", "test/only", "process/test-only", "a".repeat(64), "USD", "US", "10:00", "2027-01", "-05:00", "P30D", "11-1011.00", "7.1"].find((v) => new RegExp(pattern).test(v));
  return fits ?? `no test value fits ${pattern}`;
};
const problemsOf = (id: string, schema: unknown, value: unknown): readonly string[] =>
  new Validator(new Map([...registryOf(), [`${id}.schema.json`, schema as Schema]])).validate(value as Json, schema as Schema, `${id}.schema.json`).map((p) => `${p.path}: ${p.message}`);

/** What the check looks at: the repository, or a build made from the proposal. */
export type World = {
  readonly type: (_id: string) => CatalogEntry | undefined;
  readonly schema: (_id: string) => Node | undefined;
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};

const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);
const sorted = (v: readonly unknown[]): string => JSON.stringify(v.map((x) => JSON.stringify(x)).toSorted());
/** Where two schemas differ. The wording of a title or a description settles nothing, and neither does the order of a list of names. */
export const differences = (got: unknown, want: unknown, at = ""): string[] => {
  if (isNode(got) && isNode(want)) {
    const wording = (k: string, v: unknown): boolean => (k === "title" || k === "description") && typeof v === "string";
    return [...new Set([...Object.keys(want), ...Object.keys(got)])].filter((k) => !wording(k, want[k] ?? got[k])).flatMap((k) => {
      const path = `${at}/${k}`;
      return !(k in got) ? [`it lacks ${path}`] : !(k in want) ? [`it has ${path}, which nobody asked for`] : differences(got[k], want[k], path);
    });
  }
  const alike = Array.isArray(got) && Array.isArray(want) ? sorted(got) === sorted(want) : JSON.stringify(got) === JSON.stringify(want);
  return alike ? [] : [`${at} is ${JSON.stringify(got)}, not ${JSON.stringify(want)}`];
};
/** The records a type points at that are not declared, or not as asked. */
const refsMissing = (got: CatalogEntry | undefined, want: Adds["refs"]): string[] =>
  (want ?? []).filter((r) => !(got?.refs ?? []).some((g) => g.field === r.field && g.to === r.to)).map((r) => `${r.field} does not point at ${r.to}`);

/** What is still missing before a type is there and its contents are settled. Empty when it is done. */
export const missing = (want: CatalogEntry, w: World): string[] => {
  const got = w.type(want.id), schema = w.schema(want.id);
  if (!got || !schema) return [`no record type ${want.id} exists`];
  const asked = schemaOf(want, shapes), right = example(asked) as Node, out: string[] = [];
  if (got.data !== want.data) out.push(`its class is ${got.data}, not ${want.data}`);
  if (got.lifecycle !== want.lifecycle) out.push(`its lifecycle is ${String(got.lifecycle)}, not ${String(want.lifecycle)}`);
  if (got.folder !== want.folder) out.push(`its folder is ${got.folder}, not ${want.folder}`);
  out.push(...refsMissing(got, want.refs), ...differences(schema, asked));
  out.push(...problemsOf(want.id, schema, right).map((p) => `it refuses a right record: ${p}`));
  for (const f of want.required ?? []) if (!problemsOf(want.id, schema, Object.fromEntries(Object.entries(right).filter(([k]) => k !== f))).length) out.push(`it takes a record with no ${f}`);
  if (!problemsOf(want.id, schema, { ...right, not_a_field: "x" }).length) out.push("it takes a field nobody defined");
  out.push(...(proposal.writers[want.id] ?? []).filter((a) => !w.writes(a).includes(want.id)).map((a) => `${a} does not write it`));
  out.push(...closesOf(want.id).flatMap((c) => unsettled(want.id, c.field, c, w)));
  return out;
};
/** Why the register does not show a content settled by this field. */
const unsettled = (type: string, field: string, c: Omit<Closes, "field">, w: World): string[] => {
  const item = w.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
  if (c.as === "named") return item?.holder === type ? [] : [`${at} does not name it as its holder`];
  if (item?.state !== "held" && item?.state !== c.as) return [`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`];
  const under = (f: string): boolean => f === `${type}.${field}` || f.startsWith(`${type}.${field}.`) || f.startsWith(`${type}.${field}[]`);
  return item.fields.some(under) ? [] : [`${at} is not held by ${field}`];
};

const partAt = (schema: unknown, path: string): unknown => path.split(".").reduce<unknown>((s, k) => {
  const props = isNode(s) ? s["properties"] : undefined;
  return isNode(props) ? props[k] : undefined;
}, schema);
/** What is still missing before a type has a field the proposal adds to it. */
export const missingField = (a: Adds, w: World): string[] => {
  const schema = w.schema(a.type), part = partAt(schema, a.path);
  if (!schema || part === undefined) return [`it has no ${a.path}`];
  const required = schema["required"];
  return [
    ...differences(part, a.schema, a.path), ...refsMissing(w.type(a.type), a.refs),
    ...(Array.isArray(required) && required.includes(a.path) ? [`${a.path} is required, and records made before it have none`] : []),
    ...a.closes.flatMap((c) => unsettled(a.type, a.path, c, w)),
  ];
};

/** What is still missing before another function's field holds what is asked of it. Its shape is the owner's to settle. */
export const missingAsk = (a: Proposal["asks"][number], w: World): string[] => {
  const schema = w.schema(a.type), i = w.content(a.activity, a.item);
  if (!has(schema, a.field)) return [`it has no ${a.field}`];
  const part = partAt(schema, a.field), takes = isNode(part) && Array.isArray(part["enum"]) ? part["enum"] : [];
  return [
    ...(a.values ?? []).filter((v) => !takes.includes(v)).map((v) => `${a.field} does not take ${v}`),
    ...(i?.holder === a.type || i?.fields.some((f) => f.startsWith(`${a.type}.`)) ? [] : [`${named(a)} does not name it`]),
  ];
};
