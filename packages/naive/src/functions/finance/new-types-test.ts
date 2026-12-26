// The record types Finance's documents need (new-types.ts, new-record-types.json), before anybody builds them. Everything
// here passes today. What is red until the types are agreed and built is in new-types-acceptance-test.ts.
//   node packages/naive/src/functions/finance/new-types-test.ts
//
// First the proposal is held to the register, the schemas and the catalog's own checks. Then the acceptance check runs on a
// build made from the proposal, right and then wrong one way at a time, so it is known to pass a right build and to catch
// a wrong one. Every record here is made from its schema with test values.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { definesPath } from "../../checks/check-document-contents.ts";
import { PACKAGE_FUNCTION } from "../../core/venture-paths.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import { type CatalogEntry, catalogProblems, schemaOf } from "../../records/record-catalog.ts";
import { elements } from "./elements.ts";
import { closesOf, type Gain, gainOf, has, missing, missingGain, type Node, partAt, proposal, register, shapes, type World } from "./new-types-for-tests.ts";
import { ELSEWHERE, FACTS, FIELDS, WORKED_OUT } from "./new-types.ts";

const onMain = new Set(readDataModel().records.map((r) => r.id));
const NEW = proposal.types.map((t) => t.id);

describe("the proposal", () => {
  test("every content no record type can hold is settled by one list, and by one only", () => {
    const listed = [...Object.values(proposal.closes).flat(), ...proposal.fields, ...proposal.worked_out].map((c) => `${c.activity} ${c.item}`);
    assert.equal(new Set(listed).size, listed.length, "a content is listed twice");
    assert.deepEqual(listed.filter((k) => !register.rows.some((r) => r.contents.some((i) => `${r.activity} ${i.item}` === k))), [], "not in the register, word for word");
    const waiting = register.rows.flatMap((r) => r.contents
      .filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null)
      .map((i) => ({ key: `${r.activity} ${i.item}`, drafted: /A record type ([a-z-]+), drafted/.exec(i.note)?.[1] ?? "" })))
      .filter((o) => !listed.includes(o.key));
    // Our draft asset-check is the asset-condition Assets drafted, so its contents wait for that one.
    const waits = waiting.map((o) => (o.drafted === "asset-check" ? "asset-condition" : o.drafted));
    assert.deepEqual([...new Set(waits)].filter((o) => !(o in ELSEWHERE)), [], "a type nobody judged");
    for (const [id, e] of Object.entries(ELSEWHERE)) assert.equal(waits.filter((o) => o === id).length, e.contents, `contents that wait for ${id}`);
  });
  test("every type has a reason to be a fact, and none is judged twice", () => {
    assert.deepEqual(Object.keys(FACTS).toSorted(), NEW.toSorted());
    const all = [FACTS, FIELDS, WORKED_OUT, ELSEWHERE].flatMap((l) => Object.keys(l));
    assert.equal(new Set(all).size, all.length);
  });
  test("the type nearest to each one is on main, and still lacks what it is said to lack", () => {
    for (const [id, { near }] of Object.entries(FACTS)) {
      assert.ok(onMain.has(near.type), `${near.type} is not on main`);
      assert.ok(!definesPath(near.type, near.lacks), `${near.type} has ${near.lacks} now, so ${id} may not be needed`);
    }
  });
  test("the catalog's own checks take every type, once the types it points at are there", () => {
    const known = new Set([...onMain, ...Object.keys(ELSEWHERE)]);
    assert.deepEqual(catalogProblems({ function: "finance", types: [...proposal.types] }, shapes, known, (folder) => PACKAGE_FUNCTION[folder.split("/")[0] ?? ""] ?? null), []);
  });
  test("every content is settled through a field the type has, and held only where its own activity writes the type", () => {
    for (const t of proposal.types) for (const c of closesOf(t.id)) {
      assert.ok(has(t, c.field), `${t.id} has no ${c.field}`);
      assert.equal(c.as !== "named", proposal.writers[t.id]?.includes(c.activity), `${t.id} is ${c.as} for ${c.activity}`);
    }
  });
  test("every writer is an element of this function", () => {
    assert.deepEqual(Object.values(proposal.writers).flat().filter((a) => !elements.some((e) => e.id === a)), []);
  });
  test("every content a field settles rests on one that is said whole, and none is said that no content needs", () => {
    assert.deepEqual(proposal.fields.filter((f) => !gainOf(f.type, f.field)).map((f) => `${f.type}.${f.field}`), []);
    assert.deepEqual(proposal.gains.filter((g) => !proposal.fields.some((f) => gainOf(f.type, f.field) === g)).map((g) => `${g.type}.${g.field}`), []);
    for (const f of proposal.fields) { const g = gainOf(f.type, f.field); assert.ok(g && has(withGain({}, g), f.field), `${f.type}.${f.field} is no part of what is said`); }
    for (const g of proposal.gains) for (const r of g.refs) assert.ok(has(withGain({}, g), r.field) && onMain.has(r.to), `${g.type}.${r.field} points at ${r.to}`);
  });
});

/** Takes the words out and leaves every field name: what is there takes anything. */
const stripped = (s: Node): Node => ({ ...s, properties: Object.fromEntries(Object.keys((s["properties"] ?? {}) as Node).map((k) => [k, {}])) });
/** The schema with the first place `change` fits changed, and nothing else. Null when it fits nowhere below the top. */
const deep = (s: Node, change: (_n: Node) => Node | null, top = true): Node | null => {
  const here = top ? null : change(s);
  if (here) return here;
  for (const [k, v] of Object.entries(s)) {
    if (typeof v !== "object" || v === null || Array.isArray(v)) continue;
    const made = deep(v as Node, change, k === "properties");
    if (made) return { ...s, [k]: made };
  }
  return null;
};
const fewer: (_n: Node) => Node | null = (n) => (Array.isArray(n["required"]) && n["required"].length > 0 && n["type"] === "object" ? { ...n, required: n["required"].slice(1) } : null);
const looser: (_n: Node) => Node | null = (n) => (n["format"] === "date" || Array.isArray(n["enum"]) ? { type: "string" } : null);
/** A schema that has the field at its path. */
const withGain = (s: Node, g: Gain): Node => {
  const put = (at: Node, [step = "", ...rest]: readonly string[]): Node => {
    const name = step.replace(/\[\]$/, ""), props = (at["properties"] ?? {}) as Readonly<Record<string, Node>>, now = props[name] ?? {};
    const next = rest.length === 0 ? g.shape : step.endsWith("[]") ? { ...now, type: "array", items: put((now["items"] ?? {}) as Node, rest) } : put(now, rest);
    return { ...at, properties: { ...props, [name]: next } };
  };
  return put(s, g.field.split("."));
};

describe("the acceptance check of a type", () => {
  const world = (t: CatalogEntry): World => ({
    type: () => t, schema: () => schemaOf(t, shapes) as Node, writes: (a) => (proposal.writers[t.id]?.includes(a) ? [t.id] : []),
    model: () => ({ function: "finance", refs: t.refs ?? [] }),
    content: (activity, item) => {
      const c = closesOf(t.id).find((x) => x.activity === activity && x.item === item);
      return c && (c.as === "named" ? { state: "absent", fields: [], holder: t.id } : { state: c.as, fields: [`${t.id}.${c.field}`] });
    },
  });
  test("it passes a build that does what the proposal says", () => {
    for (const t of proposal.types) assert.deepEqual(missing(t, world(t)), [], t.id);
  });
  /** Every one of the types is built wrong this way, and every one has to be caught. `fits` leaves out the types the fault cannot be put in, and says how many are left. */
  const catches = (name: string, wrong: (_t: CatalogEntry, _w: World) => World | null, says: RegExp, tried = proposal.types.length): void => {
    test(`it catches ${name} (${tried} of ${proposal.types.length} types)`, () => {
      const all = proposal.types.flatMap((t) => { const w = wrong(t, world(t)); return w ? [{ t, w }] : []; });
      assert.equal(all.length, tried);
      for (const { t, w } of all) assert.match(missing(t, w).join("; "), says, t.id);
    });
  };
  const deeper = (change: (_n: Node) => Node | null) => (t: CatalogEntry, w: World): World | null => { const s = deep(schemaOf(t, shapes) as Node, change); return s && { ...w, schema: () => s }; };
  catches("a type in the wrong class", (t, w) => ({ ...w, type: () => ({ ...t, data: "reference" }) }), /its class is reference/);
  catches("another lifecycle", (t, w) => ({ ...w, type: () => ({ ...t, lifecycle: "run" }) }), /its lifecycle is run/);
  catches("a field left out", (t, w) => ({ ...w, schema: () => schemaOf({ ...t, properties: Object.fromEntries(Object.entries(t.properties).slice(0, -1)) }, shapes) as Node }), /is not there and not/);
  catches("every field there by name and taking anything", (t, w) => ({ ...w, schema: () => stripped(schemaOf(t, shapes) as Node) }), /is not there and not/);
  catches("a field inside another that a record may now be without", deeper(fewer), /\.required is /, 8);
  catches("a date or a fixed choice that takes any words", deeper(looser), /\.(format|enum) is not there/);
  catches("a field nobody specified", (t, w) => ({ ...w, schema: () => schemaOf({ ...t, properties: { ...t.properties, extra: { type: "string" } } }, shapes) as Node }), /\.extra is /);
  catches("a required field nobody asks for", (t, w) => ({ ...w, schema: () => ({ ...schemaOf(t, shapes), required: [] }) }), /it takes a record with no/);
  catches("a schema that takes anything", (t, w) => ({ ...w, schema: () => ({ ...schemaOf(t, shapes), additionalProperties: true }) }), /it takes a field nobody defined/);
  catches("a reference that points at nothing", (t, w) => ({ ...w, model: () => ({ function: "finance", refs: (t.refs ?? []).slice(1) }) }), /is no reference to/);
  catches("a type another function owns", (t, w) => ({ ...w, model: () => ({ function: "assets", refs: t.refs ?? [] }) }), /it belongs to assets/);
  catches("a writer that does not write it", (_, w) => ({ ...w, writes: () => [] }), /does not write it/);
  catches("a content still open in the register", (_, w) => ({ ...w, content: () => ({ state: "absent", fields: [], holder: null }) }), /is absent, not|does not name it/);
});

describe("the acceptance check of an added field", () => {
  const world = (f: (typeof proposal.fields)[number], g: Gain): World => ({
    type: () => undefined, writes: () => [], model: () => ({ refs: g.refs }), schema: () => withGain(readSchema(f.type) as Node, g),
    content: () => ({ state: "partly", fields: [`${f.type}.${f.field}`] }),
  });
  const each = (wrong: (_g: Gain, _w: World, _f: (typeof proposal.fields)[number]) => World | null): readonly { readonly on: string; readonly says: string }[] => proposal.fields.flatMap((f) => {
    const g = gainOf(f.type, f.field);
    assert.ok(g);
    const w = wrong(g, world(f, g), f);
    return w ? [{ on: `${f.type}.${f.field}`, says: missingGain(f, w).join("; ") }] : [];
  });
  const N = proposal.fields.length;
  const catches = (name: string, wrong: Parameters<typeof each>[0], says: RegExp, tried = N): void => {
    test(`it catches ${name} (${tried} of ${N} fields)`, () => { const all = each(wrong); assert.equal(all.length, tried); for (const a of all) assert.match(a.says, says, a.on); });
  };
  const deeper = (change: (_n: Node) => Node | null) => (g: Gain, w: World): World | null => { const shape = deep({ properties: { it: g.shape } }, change), it = partAt(shape ?? undefined, "it"); return it ? { ...w, schema: (id) => withGain(readSchema(id) as Node, { ...g, shape: it }) } : null; };
  test("it passes a build that does what the proposal says", () => { for (const a of each((_, w) => w)) assert.equal(a.says, "", a.on); });
  catches("a field that takes anything", (g, w) => ({ ...w, schema: (id) => withGain(readSchema(id) as Node, { ...g, shape: {} }) }), /is not there and not/);
  catches("a field that is not there", (g, w) => { const s = w.schema(g.type); return s ? { ...w, schema: () => ({ ...s, properties: {} }) } : null; }, / has no /);
  catches("a part a record may now be without", deeper(fewer), /\.required is /, 23);
  catches("a date or a fixed choice that takes any words", deeper(looser), /\.(format|enum) is not there/, 28);
  catches("a reference that points at nothing", (g, w) => (g.refs.length ? { ...w, model: () => ({ refs: [] }) } : null), /is no reference to/, 18);
  catches("a register that names another field", (_, w, f) => ({ ...w, content: () => ({ state: "partly", fields: [`${f.type}.id`] }) }), /the register does not show it/);
});
