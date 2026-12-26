// The specified record types of Marketing and Sales are sound before they exist: every field has an activity that fills
// it, every content they close is in the document register, and their test records are valid. Green now. Whether a type is
// built is asked by record-types-to-come-acceptance-test.ts, which is red until a person agrees it and it is.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import { schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { faultsOf, missingOf } from "./record-types-to-come/faults-for-tests.ts";
import { ASKED_OF_OTHERS, ASKED_OF_US, NO_TYPE, TYPES_TO_COME } from "./record-types-to-come/index.ts";
import { LEFT, SPECIFIED } from "./silent-activities.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));
// Record types another function specifies that a field we ask for may sit on.
const COMES: readonly string[] = ["service-solution"];
const shapes: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes;

for (const t of TYPES_TO_COME) void test(`${t.entry.id}: the specification can be trusted`, () => { assert.deepEqual(faultsOf(t, TYPES_TO_COME, register, shapes), []); });

void test("no content is closed by two types", () => {
  const closed = TYPES_TO_COME.flatMap((t) => t.closes.map((c) => `${c.activity}: ${c.item}`));
  assert.deepEqual(closed.filter((c, n) => closed.indexOf(c) < n), []);
});

void test("a draft that is no type is not specified as one, and each field asked for is on a record type that exists", () => {
  const model = readDataModel().records;
  for (const n of NO_TYPE) {
    assert.ok(!TYPES_TO_COME.some((t) => t.entry.id === n.id) && !model.some((r) => r.id === n.id), `${n.id} is a type after all`);
    for (const f of n.insteadOn) assert.ok(model.some((r) => r.id === f.type) || COMES.includes(f.type), `${f.type} is no record type`);
  }
  for (const f of ASKED_OF_US) assert.equal(model.find((r) => r.id === f.type)?.function, "marketing-and-sales", `${f.type} is not ours`);
  for (const f of ASKED_OF_OTHERS) {
    const r = model.find((x) => x.id === f.type);
    assert.equal(r?.function, f.owner, `${f.type} is not a record of ${f.owner}`);
    assert.ok(f.owner !== "marketing-and-sales" && definesPath(f.type, f.field), `${f.type} of another function does not define ${f.field}`);
    assert.ok(TYPES_TO_COME.some((t) => t.entry.id === f.to), `${f.to} is no type specified here`);
  }
});

void test("a type built to its specification has nothing missing, and one built wrong is found", () => {
  for (const t of TYPES_TO_COME) {
    const e = t.entry, refs = [...e.refs ?? [], ...t.waitingRefs].map((r) => ({ field: r.field, to: r.to }));
    const model = [{ id: e.id, data: e.data, function: "marketing-and-sales", schema: "s", refs }] as unknown as ReturnType<typeof readDataModel>["records"];
    const whole = { rows: register.rows.map((r) => ({ ...r, writes: t.writers.some((w) => w.activity === r.activity) ? [...r.writes, e.id] : r.writes, contents: r.contents.map((x) => { const c = t.closes.find((y) => y.activity === r.activity && y.item === x.item); return c ? { ...x, state: "held", fix: null, fields: c.fields.map((f) => `${e.id}.${f}`) } : x; }) })) } as unknown as Register;
    const schema = schemaOf(e, shapes), asBuilt = (s: unknown) => missingOf(t, whole, shapes, model, () => s);
    assert.deepEqual(asBuilt(schema), []);
    assert.notDeepEqual(asBuilt({ ...schema, required: ["id"] }), [], `${e.id}: other required fields are not found`);
    assert.notDeepEqual(asBuilt({ ...schema, properties: Object.fromEntries(Object.entries(schema["properties"] as object).map(([k]) => [k, { type: "string" }])) }), [], `${e.id}: fields of another shape are not found`);
    assert.notDeepEqual(missingOf(t, whole, shapes, model.map((m) => ({ ...m, refs: [] })), () => schema), refs.length ? [] : null, `${e.id}: a reference left out is not found`);
    assert.notDeepEqual(missingOf(t, register, shapes, model, () => schema), [], `${e.id}: contents nobody holds are not found`);
  }
});

// The types another function specifies. An activity of ours that needs one waits for that function's draft.
const OTHERS: readonly string[] = ["relationship", "ranking", "interest-declaration", "employee-communication", "customer-requirement", "service-solution"];
void test("every type an activity waits for is specified here or belongs to another function", () => {
  const needed = [...LEFT.flatMap((l) => l.why === "type-to-come" ? l.needs : []), ...SPECIFIED.flatMap((s) => (s.stillNeeds ?? []).map((n) => n.type))].filter((n) => !n.includes("."));
  assert.deepEqual([...new Set(needed)].filter((n) => !TYPES_TO_COME.some((t) => t.entry.id === n) && !OTHERS.includes(n)).toSorted(), []);
});
