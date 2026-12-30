// Every field that says who did something is marked in its schema as a person's act, or listed with the reason it is
// not one, so a new record type cannot forget it. And what counts as a new claim, on small values.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { listSchemas, readSchema } from "./index.ts";
import { claimsPersonAct, personActFields } from "./person-acts.ts";

const listed = (JSON.parse(readFileSync(new URL("./person-acts.json", import.meta.url), "utf8")) as { not_an_act: Record<string, string[]> }).not_an_act;
const found = listSchemas().flatMap((file) => personActFields(readSchema(file)).map((f) => ({ ...f, at: `${file.replace(".schema.json", "")} ${f.path}` })));

test("every field that says who did something is marked as a person's act or listed with the reason it is not", () => {
  const known = new Set(Object.values(listed).flat());
  assert.deepEqual(found.filter((f) => !f.marked && !known.has(f.at)).map((f) => f.at), [], "mark it x-person-act in its schema, or list it in person-acts.json under a reason");
});

test("the list holds no field that is marked, gone, or listed twice", () => {
  const open = new Set(found.filter((f) => !f.marked).map((f) => f.at)), all = Object.values(listed).flat();
  assert.deepEqual(all.filter((at) => !open.has(at)), []);
  assert.equal(new Set(all).size, all.length);
});

test("a new schema that says who approved it, by name or in words, is asked about", () => {
  const schema = { type: "object", properties: { signed_off_by: { type: "string" }, seal: { type: "string", description: "The person who sealed it" }, note: { type: "string" } } };
  assert.deepEqual(personActFields(schema), [{ path: "signed_off_by", marked: false }, { path: "seal", marked: false }]);
});

const supplier = readSchema("supplier"), decision = readSchema("decision-record"), detector = readSchema("detector");

test("filling or changing a marked field is a claim; keeping it, clearing it or changing another field is not", () => {
  assert.equal(claimsPersonAct(supplier, null, { approved_by: "Torian" }), "approved_by");
  assert.equal(claimsPersonAct(supplier, { approved_by: "Dana" }, { approved_by: "Torian" }), "approved_by");
  assert.equal(claimsPersonAct(supplier, { approved_by: "Torian" }, { approved_by: "Torian", name: "Acme" }), null);
  assert.equal(claimsPersonAct(supplier, { approved_by: "Torian" }, { approved_by: null }), null);
  assert.equal(claimsPersonAct(supplier, null, { name: "Acme", approved_by: null }), null);
});

test("a mark inside a list is read with its item: what one idea says is not passed to another", () => {
  const was = { candidates: [{ id: "a", withdrawn_by: "Torian" }, { id: "b" }] };
  assert.equal(claimsPersonAct(decision, was, { candidates: [{ id: "b" }, { id: "a", withdrawn_by: "Torian" }] }), null);
  assert.equal(claimsPersonAct(decision, was, { candidates: [{ id: "a", withdrawn_by: "Torian" }, { id: "b", withdrawn_by: "Torian" }] }), "candidates.withdrawn_by");
});

test("a word that says Naive set it is no person's act", () => {
  assert.equal(claimsPersonAct(detector, null, { costs: { set_by: "tier" } }), null);
  assert.equal(claimsPersonAct(detector, null, { costs: { set_by: "Torian" } }), "costs.set_by");
});
