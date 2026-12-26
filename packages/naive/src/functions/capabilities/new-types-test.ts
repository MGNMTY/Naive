// The record types Capabilities' documents need (new-types.ts, new-record-types.json), as acceptance tests.
//   node packages/naive/src/functions/capabilities/new-types-test.ts
//
// First the proposal is held to the register, the schemas and the catalog's own checks, which passes today. Then the
// acceptance check runs on a build made from the proposal, right and then wrong one way at a time, so it is known to pass a
// right build and to catch a wrong one. Last it runs on the repository, and fails for each type until a person has agreed it
// and it is built. Every record here is made from its schema with test values.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { schemaHasPath, parseFieldPath } from "../../core/field-path.ts";
import { PACKAGE_FUNCTION } from "../../core/venture-paths.ts";
import { readDataModel } from "../../records/index.ts";
import { type Catalog, type CatalogEntry, catalogProblems, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { CHOICES, DROPPED, FACTS, FOLDED, INPUTS } from "./new-types.ts";

type Place = { readonly activity: string; readonly item: string };
type Settles = "held" | "partly" | "named";
type Closes = Place & { readonly field: string; readonly as: Settles };
type Adds = { readonly type: string; readonly path: string; readonly schema: Node; readonly closes: readonly (Place & { readonly as: Settles })[] };
type Proposal = {
  readonly shapes: Shapes; readonly types: readonly CatalogEntry[];
  readonly closes: Readonly<Record<string, readonly Closes[]>>;
  readonly writers: Readonly<Record<string, readonly string[]>>;
  readonly adds: readonly Adds[];
  readonly reuse: readonly (Place & { readonly type: string; readonly field: string })[];
  readonly asks: readonly (Place & { readonly type: string; readonly field: string })[];
  readonly worked_out: readonly Place[]; readonly waits: readonly Place[];
  readonly elsewhere: readonly (Place & { readonly type: string })[];
};
type Item = { readonly state: string; readonly fields: readonly string[]; readonly holder?: string | null; readonly note?: string | null };
type Node = Readonly<Record<string, unknown>>;

const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const proposal = read<Proposal>("./new-record-types.json");
const register = read<Register>("./document-contents.json");
const built = read<Catalog>("./record-types.json").types;
const shapes: Shapes = { ...proposal.shapes, ...read<{ readonly shapes: Shapes }>("../../records/lifecycle-shapes.json").shapes };
const onMain = new Set(readDataModel().records.map((r) => r.id));
const contentOf = (activity: string, item: string): Item | undefined => register.rows.find((r) => r.activity === activity)?.contents.find((i) => i.item === item);
const closesOf = (id: string): readonly Closes[] => proposal.closes[id] ?? [];
const named = (p: Place): string => `${p.activity} ${p.item}`;
const NEW = proposal.types.map((t) => t.id);

/** Whether a schema has a path. */
const has = (schema: unknown, path: string): boolean => {
  const steps = parseFieldPath(path);
  return steps !== null && schemaHasPath(schema as never, steps);
};
/** Every path of a schema, as the register writes one. */
const pathsOf = (s: Node, at = ""): string[] => Object.entries((s["properties"] ?? {}) as Readonly<Record<string, Node>>).flatMap(([k, v]) => {
  const inner = v["type"] === "array" ? (v["items"] ?? {}) as Node : v, path = `${at}${k}${v["type"] === "array" ? "[]" : ""}`;
  return [path, ...pathsOf(inner, `${path}.`)];
});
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
  assert.ok(fits !== undefined, `the test has no value for ${pattern}`);
  return fits;
};
const problemsOf = (id: string, schema: unknown, value: unknown): readonly string[] =>
  new Validator(new Map([...registryOf(), [`${id}.schema.json`, schema as Schema]])).validate(value as Json, schema as Schema, `${id}.schema.json`).map((p) => `${p.path}: ${p.message}`);

/** What the acceptance check looks at: the repository, or a build made from the proposal. */
type World = {
  readonly type: (_id: string) => CatalogEntry | undefined;
  readonly schema: (_id: string) => Node | undefined;
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};

/** What is still missing before a type is there and its contents are settled. Empty when it is done. */
const missing = (want: CatalogEntry, w: World): string[] => {
  const got = w.type(want.id), schema = w.schema(want.id);
  if (!got || !schema) return [`no record type ${want.id} exists`];
  const right = example(schemaOf(want, shapes)) as Node, out: string[] = [];
  if (got.data !== want.data) out.push(`its class is ${got.data}, not ${want.data}`);
  if (got.lifecycle !== want.lifecycle) out.push(`its lifecycle is ${String(got.lifecycle)}, not ${String(want.lifecycle)}`);
  out.push(...pathsOf(want as Node).filter((p) => !has(schema, p.replace(/\[\]$/, ""))).map((p) => `its schema has no ${p}`));
  out.push(...problemsOf(want.id, schema, right).map((p) => `it refuses a right record: ${p}`));
  for (const f of want.required ?? []) if (!problemsOf(want.id, schema, Object.fromEntries(Object.entries(right).filter(([k]) => k !== f))).length) out.push(`it takes a record with no ${f}`);
  if (!problemsOf(want.id, schema, { ...right, not_a_field: "x" }).length) out.push("it takes a field nobody defined");
  out.push(...(proposal.writers[want.id] ?? []).filter((a) => !w.writes(a).includes(want.id)).map((a) => `${a} does not write it`));
  out.push(...unsettled(want.id, w));
  return out;
};
/** The contents a type should settle that the register does not show settled. */
const unsettled = (id: string, w: World): string[] => closesOf(id).flatMap((c) => {
  const item = w.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
  if (c.as === "named") return item?.holder === id ? [] : [`${at} does not name it as its holder`];
  if (item?.state !== "held" && item?.state !== c.as) return [`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`];
  return item.fields.includes(`${id}.${c.field}`) ? [] : [`${at} is not held by ${c.field}`];
});
/** A field asked for that is there today, and lacks a value. */
const VALUES: readonly string[] = ["service-request.kind"];
const short = (all: readonly string[]): string => `${all.slice(0, 3).join("; ")}${all.length > 3 ? `; and ${all.length - 3} more` : ""}`;

describe("the proposal", () => {
  test("every content no record type can hold is settled once: by a type, a field, a record on main, code, another draft, a choice, or a reason to wait", () => {
    const { reuse, asks, worked_out, waits, elsewhere } = proposal;
    const listed = [Object.values(proposal.closes).flat(), proposal.adds.flatMap((a) => a.closes), reuse, asks, worked_out, waits, elsewhere, Object.values(CHOICES).flatMap((c) => c.contents)].flat().map(named);
    assert.equal(new Set(listed).size, listed.length, "a content is listed twice");
    const open = register.rows.flatMap((r) => r.contents.filter((i) => i.state !== "held" && !i.holder).map((i) => named({ activity: r.activity, item: i.item })));
    assert.deepEqual(listed.toSorted(), open.toSorted());
  });
  test("every type has a reason to be a fact and an answer for each input that is not as it should be, and none is judged twice", () => {
    assert.deepEqual(Object.keys(FACTS).toSorted(), NEW.toSorted());
    assert.deepEqual(Object.keys(INPUTS).toSorted(), NEW.toSorted());
    const all = [FACTS, FOLDED, CHOICES].flatMap((l) => Object.keys(l));
    assert.equal(new Set(all).size, all.length);
  });
  test("a field said not to be stored is not on the type", () => {
    for (const [id, fields] of Object.entries(DROPPED)) for (const f of Object.keys(fields)) {
      const t = proposal.types.find((x) => x.id === id);
      if (t) assert.ok(!has(t, f), `${id}.${f}`);
    }
  });
  test("each added field is new, optional and on a type this function has, and a record on main holds what it is said to hold", () => {
    for (const a of proposal.adds) {
      assert.ok(built.some((t) => t.id === a.type), `${a.type} is not this function's`);
      assert.ok(!definesPath(a.type, a.path), `${a.type}.${a.path} is there already`);
    }
    for (const r of proposal.reuse) assert.ok(definesPath(r.type, r.field), `${r.type}.${r.field}`);
    for (const a of proposal.asks) assert.equal(definesPath(a.type, a.field), VALUES.includes(`${a.type}.${a.field}`), `${a.type}.${a.field}`);
  });
  test("the type nearest to each one is on main, and still lacks what it is said to lack", () => {
    for (const [id, { near }] of Object.entries(FACTS)) {
      assert.ok(onMain.has(near.type), `${near.type} is not on main`);
      assert.ok(!definesPath(near.type, near.lacks), `${near.type} has ${near.lacks} now, so ${id} may not be needed`);
    }
  });
  test("the catalog's own checks take every type, once the types it points at are there", () => {
    const known = new Set([...onMain, ...NEW]);
    assert.deepEqual(catalogProblems({ function: "capabilities", types: [...proposal.types] }, shapes, known, (folder) => PACKAGE_FUNCTION[folder.split("/")[0] ?? ""] ?? null), []);
  });
  test("every content is settled through a field the type has, and held only where its own activity writes the type", () => {
    for (const t of proposal.types) for (const c of closesOf(t.id)) {
      assert.ok(has(t, c.field), `${t.id} has no ${c.field}`);
      assert.ok(c.as === "named" || proposal.writers[t.id]?.includes(c.activity), `${t.id} is ${c.as} for ${c.activity}`);
    }
  });
  test("every writer is an element of this function", () => {
    assert.deepEqual(Object.values(proposal.writers).flat().filter((a) => !elements.some((e) => e.id === a)), []);
  });
});

describe("the acceptance check", () => {
  const world = (t: CatalogEntry): World => ({
    type: () => t, schema: () => schemaOf(t, shapes) as Node, writes: (a) => (proposal.writers[t.id]?.includes(a) ? [t.id] : []),
    content: (activity, item) => {
      const c = closesOf(t.id).find((x) => x.activity === activity && x.item === item);
      return c && (c.as === "named" ? { state: "absent", fields: [], holder: t.id } : { state: c.as, fields: [`${t.id}.${c.field}`] });
    },
  });
  test("it passes a build that does what the proposal says", () => {
    for (const t of proposal.types) assert.deepEqual(missing(t, world(t)), [], t.id);
  });
  const catches = (name: string, wrong: (_t: CatalogEntry, _w: World) => World, says: RegExp): void => {
    test(`it catches ${name}`, () => { for (const t of proposal.types) assert.match(missing(t, wrong(t, world(t))).join("; "), says, t.id); });
  };
  catches("a type in the wrong class", (t, w) => ({ ...w, type: () => ({ ...t, data: "reference" }) }), /its class is reference/);
  catches("another lifecycle", (t, w) => ({ ...w, type: () => ({ ...t, lifecycle: "run" }) }), /its lifecycle is run/);
  catches("a field left out", (t, w) => ({ ...w, schema: () => schemaOf({ ...t, properties: Object.fromEntries(Object.entries(t.properties).slice(0, -1)) }, shapes) as Node }), /its schema has no/);
  catches("a required field nobody asks for", (t, w) => ({ ...w, schema: () => ({ ...schemaOf(t, shapes), required: [] }) }), /it takes a record with no/);
  catches("a schema that takes anything", (t, w) => ({ ...w, schema: () => ({ ...schemaOf(t, shapes), additionalProperties: true }) }), /it takes a field nobody defined/);
  catches("a writer that does not write it", (_, w) => ({ ...w, writes: () => [] }), /does not write it/);
  catches("a content still open in the register", (_, w) => ({ ...w, content: () => ({ state: "absent", fields: [], holder: null }) }), /is absent, not|does not name it/);
});

describe("the repository", () => {
  const registry = registryOf();
  const outputs = (activity: string): readonly string[] => {
    const e = elements.find((x) => x.id === activity);
    if (!e || !("value" in e.outputs) || !Array.isArray(e.outputs.value)) return [];
    return (e.outputs.value as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => (o.record && o.record.owed === undefined ? [o.record.id] : []));
  };
  const today: World = { type: (id) => built.find((t) => t.id === id), schema: (id) => registry.get(`${id}.schema.json`) as Node | undefined, writes: outputs, content: contentOf };
  for (const t of proposal.types) test(`${t.id} is a record type and settles ${closesOf(t.id).length} contents`, () => { const m = missing(t, today); assert.ok(!m.length, short(m)); });
  for (const a of proposal.adds) test(`${a.type} has ${a.path} and settles ${a.closes.length} contents`, () => {
    const m = [...(definesPath(a.type, a.path) ? [] : [`it has no ${a.path}`]), ...a.closes.flatMap((c) => {
      const item = contentOf(c.activity, c.item);
      if (c.as === "named") return item?.holder === a.type ? [] : [`${named(c)} does not name it as its holder`];
      return (item?.state === "held" || item?.state === c.as) && item.fields.some((f) => f.startsWith(`${a.type}.${a.path}`)) ? [] : [`${named(c)} is not ${c.as}`];
    })];
    assert.ok(!m.length, short(m));
  });
  test(`the ${proposal.reuse.length} contents a record on main holds name it as their holder`, () => {
    const m = proposal.reuse.filter((r) => { const i = contentOf(r.activity, r.item); return i?.holder !== r.type && !i?.fields.some((f) => f.startsWith(`${r.type}.`)); }).map(named);
    assert.ok(!m.length, short(m));
  });
  // Either answer to a choice settles its contents, so this asks only that some record type that exists holds each one.
  for (const [id, c] of Object.entries(CHOICES)) test(`${id}: ${c.question} Its ${c.contents.length} contents have a holder`, () => {
    const open = c.contents.filter((x) => { const i = contentOf(x.activity, x.item); return i?.state !== "held" && !(i?.holder && onMain.has(i.holder)); });
    assert.ok(!open.length, short(open.map(named)));
  });
});
