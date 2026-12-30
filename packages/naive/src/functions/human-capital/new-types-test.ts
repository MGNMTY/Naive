// Holds the agreed record types (new-types.ts, new-record-types.json) to the register, the schemas and the catalog's own
// checks, and proves the acceptance check: it passes a build made from the specification, and catches one made wrong, one way at
// a time. It says nothing about whether a type is built, so it passes today. new-types-acceptance-test.ts does that.
//   node packages/naive/src/functions/human-capital/new-types-test.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath } from "../../checks/check-document-contents.ts";
import { PACKAGE_FUNCTION } from "../../core/venture-paths.ts";
import { readDataModel } from "../../records/index.ts";
import { type Catalog, type CatalogEntry, catalogProblems, schemaOf } from "../../records/record-catalog.ts";
import { registryOf } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { closesOf, differences, has, missing, type Node, onMain, proposal, register, shapes, type World } from "./new-types-for-tests.ts";
import { CHOICES, ELSEWHERE, FACTS, FOLDED, WORKED_OUT } from "./new-types.ts";

const NEW = proposal.types.map((t) => t.id);

describe("the proposal", () => {
  test("every content no record type can hold is settled by one list, and by one only", () => {
    const listed = [...Object.values(proposal.closes).flat(), ...proposal.worked_out].map((c) => `${c.activity} ${c.item}`);
    assert.equal(new Set(listed).size, listed.length, "a content is listed twice");
    assert.deepEqual(listed.filter((k) => !register.rows.some((r) => r.contents.some((i) => `${r.activity} ${i.item}` === k))), [], "not in the register, word for word");
    const open = register.rows.flatMap((r) => r.contents.filter((i) => (i.note ?? "").startsWith("Owed: ")).map((i) => ({ key: `${r.activity} ${i.item}`, owed: /^Owed: ([a-z-]+)/.exec(i.note ?? "")?.[1] ?? "" })));
    const waiting = open.filter((o) => !listed.includes(o.key));
    assert.deepEqual([...new Set(waiting.map((o) => o.owed))].filter((o) => !(o in ELSEWHERE)), [], "a type nobody judged");
    for (const [id, e] of Object.entries(ELSEWHERE)) assert.equal(waiting.filter((o) => o.owed === id).length, e.contents, `contents that wait for ${id}`);
  });
  test("every type has a reason to be a fact, and none is judged twice", () => {
    assert.deepEqual(Object.keys(FACTS).toSorted(), NEW.toSorted());
    const all = [FACTS, FOLDED, WORKED_OUT, ELSEWHERE].flatMap((l) => Object.keys(l));
    assert.equal(new Set(all).size, all.length);
  });
  test("each choice a person made is carried out: a type of its own, or the fields it adds to the role", () => {
    assert.deepEqual(Object.keys(CHOICES).filter((id) => !NEW.includes(id)), ["job-description"]);
    assert.ok(closesOf("role").length > 0 && Object.keys(proposal.added["role"] ?? {}).length > 0);
    assert.doesNotMatch(JSON.stringify(proposal), /job-description/);
  });
  test("the type nearest to each one is on main, and still lacks what it is said to lack", () => {
    for (const [id, { near }] of Object.entries(FACTS)) {
      assert.ok(onMain.has(near.type), `${near.type} is not on main`);
      assert.ok(!definesPath(near.type, near.lacks), `${near.type} has ${near.lacks} now, so ${id} may not be needed`);
    }
  });
  test("the catalog's own checks take every type, once the types it points at are there", () => {
    const known = new Set([...onMain, ...NEW, ...Object.keys(ELSEWHERE)]);
    assert.deepEqual(catalogProblems({ function: "human-capital", types: [...proposal.types] }, shapes, known, (folder) => PACKAGE_FUNCTION[folder.split("/")[0] ?? ""] ?? null), []);
  });
  test("every content is settled through a field the type has, and held only where its own activity writes the type", () => {
    for (const t of proposal.types) for (const c of closesOf(t.id)) {
      assert.ok(has(t, c.field), `${t.id} has no ${c.field}`);
      assert.equal(c.as !== "named", proposal.writers[t.id]?.includes(c.activity), `${t.id} is ${c.as} for ${c.activity}`);
    }
  });
  test("a field added to a type on main has a type to go into, and settles contents", () => {
    for (const [id, fields] of Object.entries(proposal.added)) {
      for (const path of Object.keys(fields)) { const part = path.split(".").slice(0, -1).join("."); assert.ok(onMain.has(id) && (part === "" || definesPath(id, part)), `${id}.${path}`); }
      for (const c of closesOf(id)) assert.ok(has({ type: "object", properties: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.split(".").at(-1), v])) }, c.field.split(".").slice(id === "training-record" ? 1 : 0).join(".")), `${id} has no ${c.field}`);
    }
  });
  test("every writer is an element of this function", () => {
    assert.deepEqual(Object.values(proposal.writers).flat().filter((a) => !elements.some((e) => e.id === a)), []);
  });
});

describe("the acceptance check", () => {
  const world = (t: CatalogEntry): World => ({
    type: () => t, schema: () => clone(schemaOf(t, shapes)), refs: () => t.refs ?? [], writes: (a) => (proposal.writers[t.id]?.includes(a) ? [t.id] : []),
    content: (activity, item) => {
      const c = closesOf(t.id).find((x) => x.activity === activity && x.item === item);
      return c && (c.as === "named" ? { state: "absent", fields: [], holder: t.id } : { state: c.as, fields: [`${t.id}.${c.field}`] });
    },
  });
  const clone = (v: unknown): Node => JSON.parse(JSON.stringify(v)) as Node;
  test("it passes a build that does what the proposal says", () => {
    for (const t of proposal.types) assert.deepEqual(missing(t, world(t)), [], t.id);
  });
  test("it finds nothing wrong with the types this function has on main, compared with their own catalog", () => {
    const registry = registryOf(), records = readDataModel().records;
    const types = (JSON.parse(readFileSync(new URL("./record-types.json", import.meta.url), "utf8")) as Catalog).types;
    for (const t of types) {
      assert.deepEqual(differences(clone(schemaOf(t, shapes)), registry.get(`${t.id}.schema.json`) as Node), [], t.id);
      assert.deepEqual((records.find((r) => r.id === t.id)?.refs ?? []).map(({ field, to }) => ({ field, to })), (t.refs ?? []).map(({ field, to }) => ({ field, to })), t.id);
    }
  });
  test("it passes a build that puts a description better", () => {
    for (const t of proposal.types) assert.deepEqual(missing(t, { ...world(t), type: () => ({ ...t, description: "Other words", why: "Other words" }) }), [], t.id);
  });
  /** Runs the check on each type built wrong in one way. A way that a type has no place for, such as a word left out of a list it does not have, is passed over, and some type must have one. */
  const catches = (name: string, wrong: (_t: CatalogEntry, _w: World) => World | null, says: RegExp): void => {
    test(`it catches ${name}`, () => {
      const tried = proposal.types.flatMap((t) => { const w = wrong(t, world(t)); return w ? [{ t, w }] : []; });
      assert.ok(tried.length > 0, "no type has a place for this");
      for (const { t, w } of tried) assert.match(missing(t, w).join("; "), says, t.id);
    });
  };
  /** The first part of a schema, at any depth below the record itself, that `is` picks, changed by `to`. Null when there is none. */
  const inside = (t: CatalogEntry, is: (_n: Node) => boolean, to: (_n: Node) => Node): Node | null => {
    let done = false;
    const walk = (n: unknown, top: boolean): unknown => {
      if (typeof n !== "object" || n === null || Array.isArray(n)) return n;
      if (!done && !top && is(n as Node)) { done = true; return to(n as Node); }
      return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, walk(v, false)]));
    };
    const s = walk(clone(schemaOf(t, shapes)), true) as Node;
    return done ? s : null;
  };
  const without = (n: Node, key: string): Node => Object.fromEntries(Object.entries(n).filter(([k]) => k !== key));
  const schemaIs = (w: World, schema: Node | null): World | null => (schema ? { ...w, schema: () => schema } : null);
  catches("a type in the wrong class", (t, w) => ({ ...w, type: () => ({ ...t, data: "reference" }) }), /data is "reference"/);
  catches("another lifecycle", (t, w) => ({ ...w, type: () => ({ ...t, lifecycle: "run" }) }), /lifecycle is "run"/);
  catches("records kept in another folder", (t, w) => ({ ...w, type: () => ({ ...t, folder: "elsewhere" }) }), /folder is "elsewhere"/);
  catches("fields that take anything", (t, w) => ({ ...w, schema: () => { const s = clone(schemaOf(t, shapes)); return { ...s, properties: Object.fromEntries(Object.keys(s["properties"] as Node).map((k) => [k, {}])) }; } }), /in the schema, \w+: type is nothing, not/);
  catches("a field left out", (t, w) => schemaIs(w, clone(schemaOf({ ...t, properties: Object.fromEntries(Object.entries(t.properties).slice(0, -1)) }, shapes))), /there is no \w+/);
  catches("a field nobody asked for", (t, w) => schemaIs(w, clone(schemaOf({ ...t, properties: { ...t.properties, extra_one: { type: "string" } } }, shapes))), /extra_one is there, and nobody asked for it/);
  catches("a required field nobody asks for", (t, w) => schemaIs(w, { ...clone(schemaOf(t, shapes)), required: [] }), /the record: required is \[\]/);
  catches("a required field inside a list or a part left out", (t, w) => schemaIs(w, inside(t, (n) => Array.isArray(n["required"]), (n) => without(n, "required"))), /in the schema, \S+: required is nothing/);
  catches("a word missing from a list of words", (t, w) => schemaIs(w, inside(t, (n) => Array.isArray(n["enum"]) && n["type"] === undefined, (n) => ({ ...n, enum: (n["enum"] as readonly unknown[]).slice(1) }))), /enum is/);
  catches("a date that takes any text", (t, w) => schemaIs(w, inside(t, (n) => n["format"] === "date", (n) => without(n, "format"))), /format is nothing, not "date"/);
  catches("a list that holds another type", (t, w) => schemaIs(w, inside(t, (n) => n["type"] === "array", (n) => ({ ...n, items: { type: "boolean" } }))), /\[\]: type is "boolean"/);
  catches("a schema that takes any field", (t, w) => schemaIs(w, { ...clone(schemaOf(t, shapes)), additionalProperties: true }), /additionalProperties is true/);
  catches("a reference missing from the catalog", (t, w) => (t.refs?.length ? { ...w, type: () => ({ ...t, refs: t.refs?.slice(1) ?? [] }) } : null), /the catalog lacks the reference/);
  catches("a reference missing from the data model", (t, w) => (t.refs?.length ? { ...w, refs: () => t.refs?.slice(1) ?? [] } : null), /the data model lacks the reference/);
  catches("a writer that does not write it", (_, w) => ({ ...w, writes: () => [] }), /does not write it/);
  catches("a content still open in the register", (_, w) => ({ ...w, content: () => ({ state: "absent", fields: [], holder: null }) }), /is absent, not|does not name it/);
});
