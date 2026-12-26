// The record types this function asks for (record-types-asked-for.ts), as acceptance tests.
//   node packages/naive/src/functions/risk-and-compliance/record-types-asked-for-test.ts
//
// The first part holds the specification to the register and the data model, and passes. Every case marked "has to" fails
// today, because no type is written: a person agrees the specification first. Every value here is a test value.

import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import type { Item, Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { isFieldPath, parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { schemaOf, validate } from "../../engine/generators/generate.ts";
import { readDataModel, ROOT } from "../../records/index.ts";
import { elements } from "./elements.ts";
import { ASKED_FOR, CHANGES, CHOICES, OWNED_ELSEWHERE, REFUSED, type AskedFor, type Content, type Kind } from "./record-types-asked-for.ts";

const register: Register = runSync(readJson(join(ROOT, "packages/naive/src/functions/risk-and-compliance/document-contents.json"))) as Register;
const named = (c: Content): string => `${c.activity} content ${c.at}`;
const itemOf = (c: Content): Item => {
  const item = register.rows.find((r) => r.activity === c.activity)?.contents[c.at];
  assert.ok(item, `the register has ${named(c)}`);
  return item;
};
const typeOf = (id: string) => readDataModel().records.find((r) => r.id === id);

const pointsAt = (k: Kind): string | null => (typeof k === "string" ? null : "id" in k ? k.id : "ids" in k ? k.ids : null);
/** A test value of one kind. */
const sample = (k: Kind): unknown => {
  if (typeof k !== "string") return "one_of" in k ? k.one_of[0] : "ids" in k ? ["test-a"] : "test-a";
  switch (k) {
    case "text": return "Test words";
    case "texts": return ["Test words"];
    case "day": return "2027-05-20";
    case "number": return 0.1;
    case "money": return { value: 100, currency: "USD" };
    case "yes-no": return true;
    case "country": return "US";
    case "evidence-ids": return ["e1"];
  }
};
/** Puts a value at a field path, making each object and list of one on the way. */
const put = (record: Record<string, unknown>, path: string, value: unknown): void => {
  const names = (parseFieldPath(path) ?? []).flatMap((s, i, all) => (s.k === "field" ? [{ name: s.name, list: all[i + 1]?.k === "each" }] : []));
  let at = record;
  for (const [i, { name, list }] of names.entries()) {
    if (i === names.length - 1) { at[name] = value; return; }
    const next: Record<string, unknown> = list
      ? ((at[name] ??= [{}]) as Record<string, unknown>[])[0]!
      : ((at[name] ??= {}) as Record<string, unknown>);
    at = next;
  }
};
/** A whole test record of the type, leaving out one field or putting something else in it. */
const recordOf = (t: AskedFor, change: { readonly without?: string; readonly set?: readonly [string, unknown] } = {}): Record<string, unknown> => {
  const out: Record<string, unknown> = { id: "test-a" };
  for (const [path, [kind]] of Object.entries(t.fields)) {
    if (change.without !== undefined && (path === change.without || path.startsWith(`${change.without}[]`))) continue;
    put(out, path, change.set?.[0] === path ? change.set[1] : sample(kind));
  }
  return out;
};

const placed: readonly Content[] = [...ASKED_FOR.flatMap((t) => [...t.holds, ...t.lends]), ...[...REFUSED, ...OWNED_ELSEWHERE, ...CHOICES].flatMap((x) => x.contents)];

test("every content that waits for a record type is placed once: asked for, refused, another function's, or a person's choice", () => {
  const waiting = register.rows.flatMap((r) => r.contents.flatMap((i, at) => (i.fix === "add-field" && !i.holder ? [named({ activity: r.activity, at })] : [])));
  const names = placed.map(named);
  assert.equal(new Set(names).size, names.length, "none is placed twice");
  assert.deepEqual(waiting.filter((w) => !names.includes(w)), [], "none is left out");
  for (const c of placed) itemOf(c);
});

test("each type states a fact, its class and why, and names only fields and types that hold together", () => {
  for (const t of ASKED_FOR) {
    for (const f of Object.keys(t.fields)) assert.ok(isFieldPath(f), `${t.type}.${f} is a field path`);
    const tops = Object.keys(t.fields).map((f) => f.split(/[.[]/)[0]);
    for (const r of t.required) assert.ok(r in t.fields || tops.includes(r), `${t.type} requires ${r}, which it defines`);
    for (const h of t.holds) for (const f of h.fields) assert.ok(f in t.fields, `${t.type}.${f} is one of its fields`);
    for (const c of Object.keys(t.computed)) assert.ok(!(c in t.fields), `${t.type}.${c} is worked out, so it is not stored`);
    for (const [f, [kind]] of Object.entries(t.fields)) {
      const to = pointsAt(kind);
      assert.ok(to === null || typeOf(to) || ASKED_FOR.some((x) => x.type === to), `${t.type}.${f} points at a type that exists: ${to}`);
    }
    assert.ok(elements.some((e) => e.id === t.writer), `${t.writer} is an activity of this function`);
  }
});

for (const t of ASKED_FOR) {
  test(`${t.type} has to be in the data model as ${t.class}, owned by ${t.for_others === undefined ? "this function" : "the business"}, with each pointer declared`, () => {
    const type = typeOf(t.type);
    assert.ok(type, `${t.type} is a record type`);
    assert.equal(type.data, t.class);
    assert.equal(type.function, t.for_others === undefined ? "risk-and-compliance" : null);
    const declared = (type.refs ?? []).map((r) => `${r.field.replace(/\[\]$/, "")} ${r.to}`).toSorted();
    assert.deepEqual(declared, Object.entries(t.fields).flatMap(([f, [k]]) => { const to = pointsAt(k); return to === null ? [] : [`${f} ${to}`]; }).toSorted());
  });

  test(`${t.type} has to have a schema that takes a whole record and refuses a wrong one`, () => {
    assert.ok(typeOf(t.type), `${t.type} is a record type`);
    const schema = schemaOf(t.type);
    for (const f of Object.keys(t.fields)) assert.ok(schemaHasPath(schema, parseFieldPath(f)!), `its schema defines ${f}`);
    const whole = validate(t.type, recordOf(t));
    assert.deepEqual(whole.errors, []);
    for (const r of t.required) assert.equal(validate(t.type, recordOf(t, { without: r })).ok, false, `a record with no ${r} is refused`);
    for (const [f, [kind]] of Object.entries(t.fields)) {
      if (typeof kind !== "string" && "one_of" in kind) assert.equal(validate(t.type, recordOf(t, { set: [f, "test-of-no-such-value"] })).ok, false, `${f} refuses a word that is not in its list`);
      if (kind === "day") assert.equal(validate(t.type, recordOf(t, { set: [f, "last week"] })).ok, false, `${f} refuses what is not a day`);
    }
    for (const c of Object.keys(t.computed)) if (isFieldPath(c)) assert.equal(schemaHasPath(schema, parseFieldPath(c)!), false, `${c} is worked out and never stored`);
  });

  test(`${t.type} has to be written by ${t.writer}`, () => {
    const element = elements.find((e) => e.id === t.writer);
    assert.ok(element);
    const outputs = "value" in element.outputs ? element.outputs.value : [];
    assert.ok(outputs?.some((o) => "record" in o && (o.record as { readonly id: string }).id === t.type), `${t.writer} names ${t.type} among its outputs`);
  });

  test(`${t.type} has to close ${t.holds.length + t.lends.length} contents of the register`, () => {
    for (const h of t.holds) {
      const item = itemOf(h);
      assert.equal(item.state, "held", `${named(h)}: ${item.item}`);
      for (const f of h.fields) assert.ok(item.fields.includes(`${t.type}.${f}`), `${named(h)} names ${t.type}.${f}`);
    }
    for (const l of t.lends) assert.equal(itemOf(l).holder, t.type, `${named(l)} names ${t.type} as its holder: ${itemOf(l).item}`);
  });
}

/** An exercise as its schema asks for it today, with no plan yet. Test values. */
const exercise = { id: "test-a", objective: "Test words", kind: "full" };
test(`exercise has to take a drill of an emergency plan: ${CHANGES.drills_of_an_emergency_plan.change}`, () => {
  assert.deepEqual(validate("exercise", { ...exercise, plan: "test-plan" }).errors, [], "a drill of a continuity plan is taken, as today");
  assert.equal(validate("exercise", exercise).ok, false, "a drill of no plan is refused, as today");
  assert.deepEqual(validate("exercise", { ...exercise, emergency_plan: "test-plan" }).errors, [], "a drill of an emergency plan is taken");
});

test(`policy has to take the topic quality: ${CHANGES.a_policy_on_quality.change}`, () => {
  const topics: readonly unknown[] = (schemaOf("policy").properties["topic"] as { readonly enum?: readonly unknown[] }).enum ?? [];
  assert.ok(topics.includes("other"), "the topics are the list a policy is filed under");
  assert.ok(topics.includes("quality"), "quality is one of the topics");
});

test(`control has to say how long its proof is kept: ${CHANGES.how_long_proof_is_kept.change}`, () => {
  for (const f of ["evidence_kept_for.years", "evidence_kept_for.rule"]) assert.ok(schemaHasPath(schemaOf("control"), parseFieldPath(f)!), `control defines ${f}`);
});

test(`audit has to say what it could not see: ${CHANGES.what_an_audit_could_not_see.change}`, () => {
  assert.ok(schemaHasPath(schemaOf("audit"), parseFieldPath("limitations")!), "audit defines limitations");
});
