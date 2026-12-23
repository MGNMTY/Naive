// The draft mode of validate.ts (EE-496): a required field a draft lacks is still to fill, and every other error fails.
// Small schemas show each keyword, then one valid example record per type loses each of its fields in turn.
//
//   node packages/naive/src/records/validate-draft-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { recordFiles, registryOf, validateDraft, validateValue, Validator, type Json, type Schema } from "./validate.ts";

const check = (schema: Schema, value: Json) => new Validator(new Map([["t", schema]])).validateDraft(value, schema, "t");
const thing: Schema = {
  type: "object", required: ["id", "owner", "rules"], additionalProperties: false,
  properties: {
    id: { type: "string", pattern: "^[a-z-]+$" }, owner: { type: "string" }, size: { enum: ["small", "large"] },
    rules: { type: "array", minItems: 1, items: { type: "object", required: ["id", "text"], properties: { id: { type: "string" }, text: { type: "string" } } } },
  },
};

test("a required field that is not there is still to fill, at any depth, and is no failure", () => {
  assert.deepEqual(check(thing, { id: "a" }), { failures: [], to_fill: ["owner", "rules"] });
  assert.deepEqual(check(thing, { id: "a", owner: "b", rules: [{ id: "r" }] }), { failures: [], to_fill: ["rules/0/text"] });
  assert.deepEqual(check(thing, { id: "a", owner: "b", rules: [{ id: "r", text: "t" }] }), { failures: [], to_fill: [] });
});
test("a wrong type, an unknown field, a word outside a list and a broken pattern still fail, beside the fields to fill", () => {
  for (const [value, path] of [[{ id: "a", owner: 7 }, "owner"], [{ id: "a", colour: "red" }, "(root)"], [{ id: "a", size: "huge" }, "size"], [{ id: "A B" }, "id"]] as const) {
    const r = check(thing, value);
    assert.deepEqual(r.failures.map((f) => f.path), [path], JSON.stringify(value));
    assert.ok(r.to_fill.includes("rules"), JSON.stringify(r));
  }
});
test("a field that is there and empty is a value, so it fails where the schema refuses it", () => {
  assert.deepEqual(check(thing, { id: "a", rules: [] }).failures.map((f) => f.path), ["rules"]);
  assert.deepEqual(check(thing, { id: "a", owner: null }).failures.map((f) => f.path), ["owner"]);
});
test("a condition on a field still to fill is undecided until the field is filled", () => {
  const s: Schema = { type: "object", required: ["kind"], if: { properties: { kind: { const: "paid" } } }, then: { required: ["price"] }, else: { required: ["reason"] } };
  assert.deepEqual(check(s, {}), { failures: [], to_fill: ["kind"] });
  assert.deepEqual(check(s, { kind: "paid" }), { failures: [], to_fill: ["price"] });
  assert.deepEqual(check(s, { kind: "free" }), { failures: [], to_fill: ["reason"] });
});
test("of several alternatives a draft is held to the closest one, and fails when it could become none", () => {
  const s: Schema = { oneOf: [{ type: "object", required: ["a", "b", "c"] }, { type: "object", required: ["d"] }] };
  assert.deepEqual(check(s, {}), { failures: [], to_fill: ["d"] });
  assert.deepEqual(check({ anyOf: (s as { oneOf: Json[] }).oneOf }, {}), { failures: [], to_fill: ["d"] });
  assert.equal(check(s, "text").failures.length, 1);
});
test("on one valid example of every record type, taking any field away gives fields to fill and no failure", () => {
  const v = new Validator(registryOf());
  const seen = new Set<string>();
  const cuts = (x: Json, at: readonly string[] = []): string[][] => x === null || typeof x !== "object" ? []
    : Object.entries(x).flatMap(([k, y]) => [...(Array.isArray(x) ? [] : [[...at, k]]), ...cuts(y, [...at, k])]);
  let tried = 0;
  for (const { file, schema, form } of recordFiles()) {
    const name = basename(schema);
    if (form !== "json" || seen.has(name)) continue;
    const text = readFileSync(file, "utf8");
    const rules = v.reg.get(name);
    if (text.length > 8000 || rules === undefined || v.validate(JSON.parse(text) as Json, rules, name).length) continue;
    seen.add(name);
    for (const cut of cuts(JSON.parse(text) as Json)) {
      const doc = JSON.parse(text) as Json;
      let at = doc as { [k: string]: Json };
      for (const k of cut.slice(0, -1)) at = at[k] as { [k: string]: Json };
      Reflect.deleteProperty(at, cut[cut.length - 1] as string);
      const strict = v.validate(doc, rules, name);
      if (!strict.length || !strict.every((f) => /is a required property|is a dependency of/.test(f.message))) continue;
      tried++;
      const draft = v.validateDraft(doc, rules, name);
      assert.deepEqual(draft.failures, [], `${file} without ${cut.join("/")}`);
      assert.ok(draft.to_fill.length > 0, `${file} without ${cut.join("/")} lists nothing`);
    }
  }
  assert.ok(seen.size > 100 && tried > 500, `${seen.size} types, ${tried} fields taken away`);
});
test("by schema name: a whole record says the same in both modes, and a draft's list comes with its answer", () => {
  const name = "policy.schema.json";
  const draft = { id: "refunds", title: "Refunds", status: "draft" };
  const r = validateDraft(name, draft);
  assert.equal(r.status, 0, r.stdout);
  assert.deepEqual(r.to_fill, ["topic", "purpose", "scope", "owner", "rules", "effective_from", "review_date"]);
  assert.equal(validateValue(name, draft).status, 1);
  assert.equal(validateDraft(name, { ...draft, title: 7 }).status, 1);
  assert.equal(validateDraft("no-such.schema.json", draft).status, 2);
});
