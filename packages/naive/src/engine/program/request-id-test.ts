// How a request is named (docs/master/B8-inputs-import-fail-request/README.md, section 4.3): after the record
// wanted and what it is about, and never after the activity that asks. The last cases run the real runner through the
// real router, on Magnanimity, with a test person who states the record that is missing.
//   node packages/naive/src/engine/program/request-id-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { readDataModel } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { People } from "../../records/types/people.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { PolicyException } from "../../records/types/policy-exception.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { Customer } from "../../records/types/customer.record.ts";
import { placeOf } from "./acts.ts";
import { requestIdFor as fromImport } from "./import.ts";
import { activity, has, process as program, unchecked } from "./program.ts";
import { isAnsweredBy, requestIdFor, wantIn } from "./request-id.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const about = (id: string) => ({ type: Policy, id });

test("a request is named after the record wanted, and after the record it is about when there is one", () => {
  assert.equal(requestIdFor(PolicyException), "wants-policy-exception");
  assert.equal(requestIdFor(PolicyException, about("expenses")), "wants-policy-exception--policy--expenses");
  assert.equal(fromImport, requestIdFor, "an import names its request by the same function");
});

test("two wants of one type about different records are two requests, and the same want is one", () => {
  assert.notEqual(requestIdFor(PolicyException, about("expenses")), requestIdFor(PolicyException, about("travel")));
  assert.equal(requestIdFor(PolicyException, about("expenses")), requestIdFor(PolicyException, about("expenses")));
});

test("two records with one id, of different types, are two subjects", () => {
  assert.notEqual(requestIdFor(PolicyException, { type: Supplier, id: "north" }), requestIdFor(PolicyException, { type: Customer, id: "north" }));
});

test("no two wants share a name, for every record type there is and the ids that would run into another type's name", () => {
  const types = readDataModel().records.map(({ id }) => ({ id }));
  // For `policy` beside `policy-exception`, a record called `exception` is the one that would collide.
  const ends = types.flatMap((a) => types.filter((b) => b.id.startsWith(`${a.id}-`)).map((b) => b.id.slice(a.id.length + 1)));
  assert.ok(ends.includes("exception"));
  const seen = new Map<string, string>();
  for (const type of types) for (const subject of [undefined, ...[...new Set([...ends, "a--b", "x"])].flatMap((id) => [{ type: Policy, id }, { type: PolicyException, id }])]) {
    const id = requestIdFor(type, subject), want = JSON.stringify([type.id, subject?.type.id, subject?.id]);
    assert.equal(seen.get(id), undefined, `${id} names ${want} and ${seen.get(id)}`);
    seen.set(id, want);
    assert.deepEqual(wantIn(id), { wants: type.id, about: subject ? { type: subject.type.id, id: subject.id } : null });
  }
});

test("a name that is not made this way says no want", () => {
  for (const id of ["carry-out-sell-studio", "vision-marketing-message-1", "wants-", "wants-Policy", "wants-policy--", "wants-policy--policy", "wants-policy--policy--", "9-8-3-1-asks-policy", "policy-expenses"]) assert.equal(wantIn(id), null, id);
});

test("a request never carries a person: a person is no subject, and the door takes no email as part of an id", () => {
  assert.throws(() => requestIdFor(PolicyException, { type: People, id: "test-person" }), /name the record that is about them/);
  const at = (id: string) => validateValue(Request.schema, { id, wants: "policy-exception", about: "TEST ONLY", from: "1.1.1", status: "requested" }).status;
  assert.equal(at(requestIdFor(PolicyException, about("expenses"))), 0);
  assert.notEqual(at(requestIdFor(PolicyException, { type: Customer, id: "test@example.com" })), 0);
});

test("a new record answers the request for any of its type and the ones about a record it names, and no other", () => {
  const made = { id: "taxi", value: { id: "taxi", policy: "expenses" } };
  const answered = (id: string) => isAnsweredBy(id, PolicyException, made);
  assert.equal(answered(requestIdFor(PolicyException)), true);
  assert.equal(answered(requestIdFor(PolicyException, about("expenses"))), true);
  assert.equal(answered(requestIdFor(PolicyException, { type: PolicyException, id: "taxi" })), true, "the record asked for by its own id");
  assert.equal(answered(requestIdFor(PolicyException, about("travel"))), false);
  assert.equal(answered(requestIdFor(PolicyException, { type: Supplier, id: "expenses" })), false, "it names a policy and no supplier");
  assert.equal(answered(requestIdFor(Policy)), false, "another type");
  assert.equal(answered("exception-for-1-1-1"), false, "a name nobody can read is left alone");
});

const waiting = program({ id: "11.1.1", level: 3 }, {
  maxTries: 1,
  activities: { "11.1.1.1": activity({ title: "Look at the exceptions", entry: has(placeOf(PolicyException)), exit: unchecked, tasks: {} }) },
});
const REQUESTS = placeOf(Request);

test("a person who states the missing record answers the requests it answers, and leaves the rest as they stand", async () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-request-id-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-26" });
  const ask = (id: string, status = "requested"): void => { put(`${REQUESTS}/${id}.json`, { id, wants: PolicyException.id, about: "TEST ONLY", from: "9.6.2", status }); };
  const expenses = requestIdFor(PolicyException, about("expenses")), travel = requestIdFor(PolicyException, about("travel")), own = requestIdFor(PolicyException, { type: PolicyException, id: "taxi" });
  ask(expenses); ask(travel); ask(own, "rejected"); ask("exception-for-9-6-2");
  const rt = ManagedRuntime.make(programLayer(waiting, dir, {}, layerMemory));
  try {
    const t = await rt.runPromise(runProgram(waiting, dir));
    assert.match(t.waitsOn ?? "", /^confirm\/lacks/, t.why);
    await rt.runPromise(runProgram(waiting, dir, { answer: { run: t.run!, wait: t.waitsOn!, answer: "confirm", by: "test-person", records: { [placeOf(PolicyException)]: { answer: "confirm", fill: { policy: "expenses", requested_by: "test-person", reason: "TEST ONLY", expires: "2027-01-31" } } } } }));
    const stood = Object.fromEntries(readdirSync(join(dir, REQUESTS)).toSorted().map((f) => { const r = JSON.parse(readFileSync(join(dir, REQUESTS, f), "utf8")) as Request; return [r.id, r.status]; }));
    assert.deepEqual(stood, {
      "exception-for-9-6-2": "requested", [own]: "rejected", [travel]: "requested",
      [expenses]: "approved", [requestIdFor(PolicyException)]: "approved",
    });
  } finally { await rt.dispose(); }
});
