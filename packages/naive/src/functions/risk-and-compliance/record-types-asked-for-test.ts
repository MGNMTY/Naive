// The record types this function asks for (record-types-asked-for.ts), as acceptance tests.
//   node packages/naive/src/functions/risk-and-compliance/record-types-asked-for-test.ts
//
// A type has to have the whole
// schema the specification writes out, so one whose fields are there by name but take anything does not pass.
// Two cases fail until another function's type is written: a drill of an emergency plan, and who may declare a crisis.

import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { schemaOf, validate } from "../../engine/generators/generate.ts";
import { ROOT } from "../../records/index.ts";
import { blockOf, statesOf, type SchemaFragment, type Shapes } from "../../records/record-catalog.ts";
import { valueOf } from "../metamodel/element.ts";
import { elements } from "./elements.ts";
import { ASKED_FOR, CHANGES, CHOICES, type Change } from "./record-types-asked-for.ts";
import { itemOf, named, plain, pointsAt, readRegister, recordOf, typeOf, wholeSchema, wrongOf } from "./record-types-asked-for-values.ts";

const register = runSync(readRegister);
const { shapes } = runSync(readJson(join(ROOT, "packages/naive/src/records/lifecycle-shapes.json"))) as { readonly shapes: Shapes };

for (const t of ASKED_FOR) {
  test(`${t.type} has to be in the data model as ${t.class}, owned by ${t.for_others === undefined ? "this function" : "the business"}, with each pointer declared`, () => {
    const type = typeOf(t.type);
    assert.ok(type, `${t.type} is a record type`);
    assert.equal(type.data, t.class);
    assert.equal("route" in type ? type.route : undefined, t.folder);
    assert.equal(type.function, t.for_others === undefined ? "risk-and-compliance" : null);
    const declared = (type.refs ?? []).map((r) => `${r.field.replace(/\[\]$/, "")} ${r.to}`).toSorted();
    assert.deepEqual(declared, Object.entries(t.fields).flatMap(([f, [k]]) => { const to = pointsAt(k); return to === null ? [] : [`${f} ${to}`]; }).toSorted());
  });

  test(`${t.type} has to have the schema the specification writes out, and no field more`, () => {
    assert.ok(typeOf(t.type), `${t.type} is a record type`);
    const own = wholeSchema(t);
    const common = { venture: { type: "string" }, id: { type: "string", pattern: "^[a-z0-9-]+$" }, updated: { type: "string", format: "date" } };
    const { $schema: _schema, $id: _id, title: _title, transitions: _transitions, ...built } = schemaOf(t.type) as SchemaFragment;
    assert.deepEqual(plain(built), plain({
      ...own,
      required: ["id", ...(own["required"] as readonly string[])],
      properties: { ...common, ...(t.lifecycle === null ? {} : { status: { enum: statesOf(shapes[t.lifecycle]!) } }), ...(own["properties"] as object) },
    }));
  });

  test(`${t.type} has to ${t.lifecycle === null ? "have no lifecycle, because it is written once" : `follow the ${t.lifecycle} lifecycle, with the same people making each move`}`, () => {
    assert.ok(typeOf(t.type), `${t.type} is a record type`);
    const { transitions = [] } = schemaOf(t.type) as { readonly transitions?: readonly SchemaFragment[] };
    if (t.lifecycle === null) return assert.deepEqual(transitions, []);
    const { says: _asked, ...asked } = blockOf({
      id: t.type, title: t.type, description: t.fact, folder: t.folder, data: t.class, lifecycle: t.lifecycle, standard: t.standard,
      properties: {}, need_now: { discovery: 0, validation: 0, beachhead: 0, scale: 0, platform: 0 }, why: t.why_class,
    }, shapes[t.lifecycle]!);
    assert.deepEqual(transitions.map(({ says: _says, ...rest }) => rest), [asked]);
  });

  test(`${t.type} has to take a whole record and refuse each wrong one`, () => {
    assert.ok(typeOf(t.type), `${t.type} is a record type`);
    const ok = (record: Record<string, unknown>): boolean => validate(t.type, record).ok;
    assert.deepEqual(validate(t.type, recordOf(t)).errors, []);
    for (const r of t.required) assert.equal(ok(recordOf(t, [r, (h, n) => { delete h[n]; }])), false, `a record with no ${r} is refused`);
    for (const l of t.not_empty) assert.equal(ok(recordOf(t, [l, (h, n) => { h[n] = []; }])), false, `a record with nothing in ${l} is refused`);
    for (const [f, [kind]] of Object.entries(t.fields)) {
      for (const w of wrongOf(kind)) assert.equal(ok(recordOf(t, [f, (h, n) => { h[n] = w; }])), false, `${f} refuses ${JSON.stringify(w)}`);
      assert.equal(ok(recordOf(t, [f, (h) => { h["test_unknown"] = "Test words"; }])), false, `an unknown field beside ${f} is refused`);
    }
  });

  test(`${t.type} has to be written by ${t.writer}`, () => {
    const element = elements.find((e) => e.id === t.writer);
    assert.ok(element);
    const outputs = valueOf(element.outputs);
    assert.ok(outputs?.some((o) => "record" in o && (o.record as { readonly id: string }).id === t.type), `${t.writer} names ${t.type} among its outputs`);
  });

  test(`${t.type} has to close ${t.holds.length + t.lends.length} contents of the register`, () => {
    for (const h of t.holds) {
      const item = itemOf(register, h);
      assert.equal(item.state, "held", `${named(h)}: ${item.item}`);
      for (const f of h.fields) assert.ok(item.fields.includes(`${t.type}.${f}`), `${named(h)} names ${t.type}.${f}`);
    }
    for (const l of t.lends) assert.equal(itemOf(register, l).holder, t.type, `${named(l)} names ${t.type} as its holder: ${itemOf(register, l).item}`);
  });
}

/** Holds the fields a change adds to the schema the specification writes out, and the rest of the type to what it requires today. */
const adds = (change: Change, requiredToday: readonly string[]): void => {
  const asked = wholeSchema(change)["properties"] as Readonly<Record<string, unknown>>;
  const built = schemaOf(change.type);
  for (const [name, schema] of Object.entries(asked)) assert.deepEqual(plain(built.properties[name]), plain(schema), `${change.type}.${name}`);
  assert.deepEqual([...(built.required ?? [])].toSorted(), [...requiredToday].toSorted(), `${change.type} asks for what it asks for today`);
};

/** An exercise as its schema asks for it today, with no plan yet. Test values. */
const exercise = { id: "test-a", objective: "Test words", kind: "full" };
test(`exercise has to take a drill of an emergency plan: ${CHANGES.drills_of_an_emergency_plan.change}`, () => {
  assert.deepEqual(validate("exercise", { ...exercise, plan: "test-plan" }).errors, [], "a drill of a continuity plan is taken, as today");
  assert.equal(validate("exercise", exercise).ok, false, "a drill of no plan is refused, as today");
  adds(CHANGES.drills_of_an_emergency_plan, ["id", "kind", "objective"]);
  assert.deepEqual(validate("exercise", { ...exercise, emergency_plan: "test-plan" }).errors, [], "a drill of an emergency plan is taken");
  assert.equal(validate("exercise", { ...exercise, emergency_plan: "Not an id" }).ok, false, "a plan that is not an id is refused");
  const refs = (typeOf("exercise")?.refs ?? []).map((r) => `${r.field} ${r.to}`);
  for (const ref of ["plan continuity-plan", "emergency_plan emergency-plan"]) assert.ok(refs.includes(ref), `the pointer is declared: ${ref}`);
});

/** The topics a policy can be filed under today. */
const TOPICS_TODAY = ["treasury", "accounting", "budget", "pricing", "risk", "security", "privacy", "ethics", "labour", "partner", "service-delivery", "maintenance", "knowledge", "compliance", "it", "other"];
test(`policy has to take the topic quality: ${CHANGES.a_policy_on_quality.change}`, () => {
  const topics = (schemaOf("policy").properties["topic"] as { readonly enum?: readonly unknown[] }).enum ?? [];
  assert.deepEqual([...topics].toSorted(), [...TOPICS_TODAY, "quality"].toSorted(), "the topics are today's and quality");
});

test(`policy has to say which kind of risk a limit is for: ${CHANGES.the_kind_of_risk_a_limit_is_for.change}`, () => {
  const { kind, ...rest } = (schemaOf("policy").properties["limits"]?.items?.properties ?? {});
  const limits = wholeSchema(CHANGES.the_kind_of_risk_a_limit_is_for)["properties"] as { readonly limits: { readonly items: { readonly properties: { readonly kind: unknown } } } };
  assert.deepEqual(plain(kind), limits.limits.items.properties.kind);
  assert.deepEqual(kind?.enum, schemaOf("risk").properties["category"]?.enum, "a limit's kinds are the kinds a risk has");
  assert.deepEqual(Object.keys(rest).toSorted(), ["amount", "basis", "id", "name", "text"], "the rest of a limit is as it was");
  assert.deepEqual([...(schemaOf("policy").properties["limits"]?.items?.required ?? [])].toSorted(), ["id", "name"], "a limit asks for what it asks for today");
});

test(`control has to say how long its proof is kept: ${CHANGES.how_long_proof_is_kept.change}`, () => {
  adds(CHANGES.how_long_proof_is_kept, ["id", "name", "objective", "kind", "owner"]);
});

test(`audit has to say what it could not see: ${CHANGES.what_an_audit_could_not_see.change}`, () => {
  adds(CHANGES.what_an_audit_could_not_see, ["id", "title", "kind", "objective", "scope"]);
});

for (const c of Object.values(CHANGES)) for (const at of c.closes) {
  test(`${c.type} has to close ${named(at)} of the register`, () => {
    const item = itemOf(register, at);
    assert.equal(item.state, "held", item.item);
    for (const f of Object.keys(c.fields)) assert.ok(item.fields.includes(`${c.type}.${f}`), `it names ${c.type}.${f}`);
  });
}
for (const c of CHOICES) if (c.holder !== null) {
  test(`${c.holder} has to hold what this choice gives it: ${c.question}`, () => {
    assert.ok(typeOf(c.holder!), `${c.holder} is a record type`);
    for (const at of c.contents) assert.equal(itemOf(register, at).holder, c.holder, `${named(at)}: ${itemOf(register, at).item}`);
  });
}
