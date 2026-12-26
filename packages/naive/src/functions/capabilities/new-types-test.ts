// The record types Capabilities' documents need (new-types.ts, new-record-types.ts), held to the register, the schemas and
// the catalog's own checks; and the check that says whether one is built (new-types-check-for-tests.ts), shown to pass a right
// build and to refuse wrong ones. All of it passes today. What is not built yet is new-types-acceptance-test.ts's to say.
//   node packages/naive/src/functions/capabilities/new-types-test.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { definesPath } from "../../checks/check-document-contents.ts";
import { PACKAGE_FUNCTION } from "../../core/venture-paths.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import { type CatalogEntry, catalogProblems, schemaOf } from "../../records/record-catalog.ts";
import { elements } from "./elements.ts";
import { type Adds, proposal } from "./new-record-types.ts";
import { built, closesOf, differences, has, type Item, missing, missingAsk, missingField, named, type Node, register, shapes, type World } from "./new-types-check-for-tests.ts";
import { DROPPED, FACTS, FOLDED, INPUTS, READERS } from "./new-types.ts";

const onMain = new Set(readDataModel().records.map((r) => r.id));
const NEW = proposal.types.map((t) => t.id);

describe("the proposal", () => {
  test("every content no record type can hold is settled once: by a type, a field, a record on main, code, another draft, or a reason to wait", () => {
    const { reuse, asks, worked_out, waits, elsewhere } = proposal;
    const listed = [Object.values(proposal.closes).flat(), proposal.adds.flatMap((a) => a.closes), reuse, asks, worked_out, waits, elsewhere].flat().map(named);
    assert.equal(new Set(listed).size, listed.length, "a content is listed twice");
    const open = register.rows.flatMap((r) => r.contents.filter((i) => i.state !== "held" && !i.holder).map((i) => named({ activity: r.activity, item: i.item })));
    const known = new Set(register.rows.flatMap((r) => r.contents.map((i) => named({ activity: r.activity, item: i.item }))));
    assert.deepEqual(listed.filter((x) => !known.has(x)), [], "a content the register does not have");
    assert.deepEqual(open.filter((x) => !listed.includes(x)), [], "a content nothing settles");
  });
  test("every type has a reason to be a fact and an answer for each input that is not as it should be, and none is judged twice", () => {
    assert.deepEqual(Object.keys(FACTS).toSorted(), NEW.toSorted());
    assert.deepEqual(Object.keys(INPUTS).toSorted(), NEW.toSorted());
    const all = [FACTS, FOLDED].flatMap((l) => Object.keys(l));
    assert.equal(new Set(all).size, all.length);
  });
  test("a record that can harm the person who raised it says who may read it", () => {
    assert.ok(proposal.asks.some((a) => a.type === "service-request" && a.field === "kind"));
    assert.deepEqual(Object.keys(READERS).filter((id) => !onMain.has(id) && !NEW.includes(id)), []);
    for (const id of ["service-request", "ehs-event"]) assert.ok(READERS[id], id);
  });
  test("a field said not to be stored is not on the type", () => {
    for (const [id, fields] of Object.entries(DROPPED)) for (const f of Object.keys(fields)) {
      const t = proposal.types.find((x) => x.id === id);
      if (t) assert.ok(!has(t, f), `${id}.${f}`);
    }
  });
  test("each added field is new or as proposed, optional and on a type this function has, and a record on main holds what it is said to hold", () => {
    for (const a of proposal.adds) {
      assert.ok(built.some((t) => t.id === a.type), `${a.type} is not this function's`);
      if (definesPath(a.type, a.path)) assert.deepEqual(differences((readSchema(`${a.type}.schema.json`) as { readonly properties: Node }).properties[a.path], a.schema), [], `${a.type}.${a.path} is there already, and is not this one`);
    }
    for (const r of proposal.reuse) assert.ok(definesPath(r.type, r.field), `${r.type}.${r.field}`);
    for (const a of proposal.asks) assert.equal(definesPath(a.type, a.field), a.values !== undefined, `${a.type}.${a.field}`);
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

/** A schema with one thing changed wherever it occurs. Names of fields are left alone. */
type Change = (_part: Node) => Node;
const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);
const within = (part: Node, change: Change): Node => {
  const props = part["properties"], items = part["items"];
  return change({
    ...part,
    ...(isNode(props) ? { properties: Object.fromEntries(Object.entries(props).map(([k, v]) => [k, isNode(v) ? within(v, change) : v])) } : {}),
    ...(isNode(items) ? { items: within(items, change) } : {}),
  });
};
const without = (...keys: readonly string[]): Change => (p) => Object.fromEntries(Object.entries(p).filter(([k]) => !keys.includes(k)));
/** Every field is there by name and takes anything. */
const anything: Change = (p) => (isNode(p["properties"]) ? { ...p, properties: Object.fromEntries(Object.keys(p["properties"]).map((k) => [k, {}])) } : p);
/** The top of a schema as it is, and everything under it changed. */
const below = (change: Change): Change => (s) => {
  const props = s["properties"];
  return isNode(props) ? { ...s, properties: Object.fromEntries(Object.entries(props).map(([k, v]) => [k, isNode(v) ? within(v, change) : v])) } : s;
};
const WRONG: readonly (readonly [string, Change, RegExp])[] = [
  ["names the fields and lets each take anything", anything, /it lacks/],
  ["keeps no list of allowed values", (s) => within(s, without("enum")), /it lacks .*enum/],
  ["keeps no pattern an id or a code must fit", (s) => within(s, without("pattern")), /it lacks .*pattern/],
  ["takes any text for a date", (s) => within(s, without("format")), /it lacks .*format/],
  ["takes empty text", (s) => within(s, without("minLength")), /it lacks .*minLength/],
  ["requires nothing inside a list or a group", below(without("required")), /it lacks .*required/],
  ["takes undefined fields inside a list or a group", below(without("additionalProperties")), /it lacks .*additionalProperties/],
];

describe("the check on a type", () => {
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
  const refuses = (name: string, wrong: (_t: CatalogEntry, _w: World) => World | null, says: RegExp): void => {
    test(`it refuses a build that ${name}`, () => {
      let tried = 0;
      for (const t of proposal.types) {
        const w = wrong(t, world(t));
        if (w === null) continue;
        tried += 1;
        assert.match(missing(t, w).join("; "), says, t.id);
      }
      assert.ok(tried > 0, "no type shows it");
    });
  };
  refuses("puts a type in the wrong class", (t, w) => ({ ...w, type: () => ({ ...t, data: "reference" }) }), /its class is reference/);
  refuses("gives it another lifecycle", (t, w) => ({ ...w, type: () => ({ ...t, lifecycle: "run" }) }), /its lifecycle is run/);
  refuses("keeps it in another folder", (t, w) => ({ ...w, type: () => ({ ...t, folder: "capabilities/other" }) }), /its folder is/);
  refuses("points at no other record", (t, w) => (t.refs?.length ? { ...w, type: () => ({ ...t, refs: [] }) } : null), /does not point at/);
  refuses("leaves a field out", (t, w) => ({ ...w, schema: () => schemaOf({ ...t, properties: Object.fromEntries(Object.entries(t.properties).slice(0, -1)) }, shapes) as Node }), /it lacks \/properties/);
  refuses("adds a field nobody asked for", (t, w) => ({ ...w, schema: () => schemaOf({ ...t, properties: { ...t.properties, not_asked: { type: "string" } } }, shapes) as Node }), /it has \/properties\/not_asked/);
  refuses("requires one field fewer", (t, w) => (t.required?.length ? { ...w, schema: () => schemaOf({ ...t, required: t.required?.slice(1) ?? [] }, shapes) as Node } : null), /it takes a record with no/);
  refuses("takes any field at the top", (t, w) => ({ ...w, schema: () => ({ ...schemaOf(t, shapes), additionalProperties: true }) }), /it takes a field nobody defined/);
  for (const [name, change, says] of WRONG) refuses(name, (t, w) => {
    const right = schemaOf(t, shapes) as Node, wrong = change(right);
    return JSON.stringify(wrong) === JSON.stringify(right) ? null : { ...w, schema: () => wrong };
  }, says);
  refuses("writes it from no activity", (_, w) => ({ ...w, writes: () => [] }), /does not write it/);
  refuses("leaves its contents open in the register", (_, w) => ({ ...w, content: () => ({ state: "absent", fields: [], holder: null }) }), /is absent, not|does not name it/);
});

describe("the check on an added field", () => {
  const world = (a: Adds, part: unknown = a.schema): World => ({
    type: () => ({ ...built.find((t) => t.id === a.type) as CatalogEntry, refs: [...(a.refs ?? [])] }),
    schema: () => ({ type: "object", required: ["id"], properties: { [a.path]: part } }), writes: () => [],
    content: (activity, item): Item | undefined => {
      const c = a.closes.find((x) => x.activity === activity && x.item === item);
      return c && (c.as === "named" ? { state: "absent", fields: [], holder: a.type } : { state: c.as, fields: [`${a.type}.${a.path}`] });
    },
  });
  test("it passes a build that does what the proposal says", () => {
    for (const a of proposal.adds) assert.deepEqual(missingField(a, world(a)), [], `${a.type}.${a.path}`);
  });
  test("it refuses a field that takes anything, for every one of them", () => {
    for (const a of proposal.adds) assert.notDeepEqual(missingField(a, world(a, {})), [], `${a.type}.${a.path}`);
  });
  for (const [name, change] of WRONG.slice(1)) test(`it refuses a build that ${name}`, () => {
    let tried = 0;
    for (const a of proposal.adds) {
      // An added field sits inside a record, so the change is made to a record that holds only that field.
      const wrong = (change({ properties: { it: a.schema } })["properties"] as Node)["it"];
      if (JSON.stringify(wrong) === JSON.stringify(a.schema)) continue;
      tried += 1;
      assert.match(missingField(a, world(a, wrong)).join("; "), /it lacks/, `${a.type}.${a.path}`);
    }
    assert.ok(tried > 0, "no field shows it");
  });
  test("it refuses a field with no link to the record it names, and one that every old record would lack", () => {
    for (const a of proposal.adds) {
      if (a.refs?.length) assert.match(missingField(a, { ...world(a), type: () => undefined }).join("; "), /does not point at/);
      assert.match(missingField(a, { ...world(a), schema: () => ({ ...world(a).schema(a.type), required: ["id", a.path] }) }).join("; "), /is required/);
    }
  });
  test("it refuses a field whose contents are still open in the register", () => {
    for (const a of proposal.adds) if (a.closes.length) assert.match(missingField(a, { ...world(a), content: () => ({ state: "absent", fields: [], holder: null }) }).join("; "), /is absent, not|does not name it/);
  });
});

describe("the check on a field asked of another function", () => {
  const ask = proposal.asks.find((a) => a.values);
  test("it refuses one that is named in the register and still lacks the values asked for", () => {
    assert.ok(ask?.values);
    const world = (values: readonly string[]): World => ({
      type: () => undefined, writes: () => [], content: () => ({ state: "absent", fields: [], holder: ask.type }),
      schema: () => ({ type: "object", properties: { [ask.field]: { enum: values } } }),
    });
    assert.deepEqual(missingAsk(ask, world(ask.values)), []);
    assert.match(missingAsk(ask, world(ask.values.slice(1))).join("; "), /does not take/);
  });
});
