// Acceptance tests for the contact-details check (EE-412, the authority view part 5.3). Frozen: a builder fills
// check-contact-details.ts until these pass and never edits this file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../../naive/src/core/effect/fs.ts";
import { checkContactDetails, compare, contactFields, findingsOf, lineOf, LIST, lowerList, openPartySchema, SCHEMAS, type Finding } from "./check-contact-details.ts";

const F = "packages/naive/src/records/x.schema.json";
const obj = (properties: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({ type: "object", properties, ...extra });

test("a finding is one line: file, rule, pointer", () => {
  assert.equal(lineOf({ file: F, rule: "open", pointer: "/" }), `${F} open /`);
  assert.equal(lineOf({ file: F, rule: "field", pointer: "/properties/email" }), `${F} field /properties/email`);
});

test("a contact-detail field name is found at the top level and in any case", () => {
  const got = contactFields(F, obj({ Email: { type: "string" }, phone_number: { type: "string" }, name: { type: "string" } }));
  assert.deepEqual(got, [
    { file: F, rule: "field", pointer: "/properties/Email" },
    { file: F, rule: "field", pointer: "/properties/phone_number" },
  ]);
});

test("a contact-detail field is found at any depth: nested properties, items and $defs", () => {
  const schema = obj({ owner: obj({ mobile: { type: "string" } }), list: { type: "array", items: obj({ phones: { type: "string" } }) } }, { $defs: { a: obj({ home_address: { type: "string" } }) } });
  assert.deepEqual(contactFields(F, schema).map((f) => f.pointer), ["/properties/owner/properties/mobile", "/properties/list/items/properties/phones", "/$defs/a/properties/home_address"]);
});

test("a field with format email or idn-email is a format finding, whatever its name", () => {
  const got = contactFields(F, obj({ reach: { type: "string", format: "email" }, other: { type: "string", format: "idn-email" }, when: { type: "string", format: "date" } }));
  assert.deepEqual(got, [
    { file: F, rule: "format", pointer: "/properties/reach" },
    { file: F, rule: "format", pointer: "/properties/other" },
  ]);
});

test("names that only contain a contact word are not contact fields", () => {
  assert.deepEqual(contactFields(F, obj({ email_hmac: { type: "string" }, phoneme: { type: "string" }, address_space: { type: "string" }, contact_channel_policy: { type: "string" } })), []);
});

test("a schema pointing at a party is open unless additionalProperties is false", () => {
  assert.deepEqual(openPartySchema(F, obj({ party: { type: "string" } })), { file: F, rule: "open", pointer: "/" });
  assert.deepEqual(openPartySchema(F, obj({ person_id: { type: "string" } }, { additionalProperties: true })), { file: F, rule: "open", pointer: "/" });
  assert.deepEqual(openPartySchema(F, obj({ contacts: { type: "array" } }, { additionalProperties: {} })), { file: F, rule: "open", pointer: "/" });
  assert.equal(openPartySchema(F, obj({ party: { type: "string" } }, { additionalProperties: false })), null);
  assert.equal(openPartySchema(F, obj({ name: { type: "string" } })), null);
  assert.equal(openPartySchema(F, "not a schema"), null);
});

test("findingsOf lists field and format findings, then the open finding", () => {
  const got = findingsOf(F, obj({ party: { type: "string" }, email: { type: "string" } }));
  assert.deepEqual(got.map((f) => f.rule), ["field", "open"]);
});

test("compare reports a new finding and a stale line, and nothing when they match", () => {
  const a: Finding = { file: F, rule: "open", pointer: "/" };
  const b: Finding = { file: F, rule: "field", pointer: "/properties/email" };
  assert.deepEqual(compare([a], { findings: [lineOf(a)] }), []);
  const errors = compare([a, b], { findings: [lineOf(a), `${F} field /properties/fax`] });
  assert.equal(errors.length, 2);
  assert.ok(errors.some((e) => e.includes(lineOf(b))));
  assert.ok(errors.some((e) => e.includes(`${F} field /properties/fax`)));
});

test("lowerList only removes lines no longer found, keeping order and says, and never adds one", () => {
  const a: Finding = { file: F, rule: "open", pointer: "/" };
  const b: Finding = { file: F, rule: "field", pointer: "/properties/email" };
  const listed = { says: "s", findings: [`${F} field /properties/fax`, lineOf(a)] };
  assert.deepEqual(lowerList([a, b], listed), { says: "s", findings: [lineOf(a)] });
});

test("the check reads every schema under the records folder at any depth and compares with the list", async () => {
  const files = {
    [`/r/${SCHEMAS}/a.schema.json`]: JSON.stringify(obj({ party: { type: "string" } })),
    [`/r/${SCHEMAS}/deep/b.schema.json`]: JSON.stringify(obj({ email: { type: "string" } }, { additionalProperties: false })),
    [`/r/${SCHEMAS}/c.json`]: JSON.stringify(obj({ email: { type: "string" } })),
    [`/r/${LIST}`]: JSON.stringify({ findings: [`${SCHEMAS}/a.schema.json open /`] }),
  };
  const r = await Effect.runPromise(Effect.provide(checkContactDetails("/r"), MemoryFs(files)));
  assert.deepEqual(r.found.map(lineOf), [`${SCHEMAS}/a.schema.json open /`, `${SCHEMAS}/deep/b.schema.json field /properties/email`]);
  assert.equal(r.errors.length, 1);
  assert.ok(r.errors[0]!.includes(`${SCHEMAS}/deep/b.schema.json field /properties/email`));
});

test("a schema that is not JSON fails the check, naming the file", async () => {
  const files = { [`/r/${SCHEMAS}/bad.schema.json`]: "{", [`/r/${LIST}`]: JSON.stringify({ findings: [] }) };
  const r = await Effect.runPromise(Effect.result(Effect.provide(checkContactDetails("/r"), MemoryFs(files))));
  assert.equal(r._tag, "Failure");
  assert.match(String(JSON.stringify(r)), /bad\.schema\.json/);
});
