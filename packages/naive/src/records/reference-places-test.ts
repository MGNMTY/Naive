/** Every reference the data model lists is in a field its record type has, so following it reads something. */
import assert from "node:assert/strict";
import test from "node:test";
import { misplaced } from "./reference-places.ts";
import { valuesAt } from "../core/field-path.ts";

const team = { properties: { lead: {}, members: { items: { properties: { seat: {} } } }, plans: { additionalProperties: { properties: { owner: {} } } } } };
const refs = (...fields: string[]) => misplaced([{ id: "team", refs: fields.map((field) => ({ field, to: "role" })) }], () => team);

test("a reference in a field the schema has is fine, in a list and in a map too", () => {
  assert.deepEqual(refs("lead", "members[].seat", "plans[].owner"), []);
});

test("a reference in a field that crosses a list unsaid, or that is gone, is named", () => {
  const said = refs("members.seat", "deputy", "lead");
  assert.equal(said.length, 2);
  assert.match(said[0]!, /^team\.members\.seat: its schema has no such field, so the reference to role is never read/);
  assert.match(said[1]!, /^team\.deputy/);
  assert.deepEqual(valuesAt({ members: [{ seat: "cto" }] }, "members.seat"), []);
});

test("a record type with no JSON schema is not judged", () => {
  assert.deepEqual(misplaced([{ id: "recipe", refs: [{ field: "x", to: "role" }] }], () => null), []);
});
