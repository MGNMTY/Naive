// How a request is named (docs/master/B8-inputs-import-fail-request/README.md, section 4.3): after the record
// wanted and what it is about, and never after the activity that asks. The last cases run the real runner through the
// real router, on Magnanimity, with a test person who states the record that is missing.
//   node packages/naive/src/engine/program/request-id-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { placeOf } from "./acts.ts";
import { requestIdFor as fromImport } from "./import.ts";
import { activity, has, process as program, task, unchecked, type Rec } from "./program.ts";
import { isAnsweredBy, requestIdFor, WANT_KINDS, wantIn, type WantKind } from "./request-id.ts";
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

const mail = { type: DecisionRecord, id: "build-or-buy-mail" };

test("a want may be for a new look at a record that is there, and that is a request of its own (EE-654)", () => {
  assert.deepEqual([...WANT_KINDS], ["changed-since"]);
  assert.equal(requestIdFor(DecisionRecord, { ...mail, for: "changed-since" }), "wants-decision-record--decision-record--build-or-buy-mail--for-changed-since");
  assert.equal(requestIdFor(DecisionRecord, mail), "wants-decision-record--decision-record--build-or-buy-mail", "with no kind the name is as it was");
});

test("a name says its kind, and the kind is no part of the record's id", () => {
  for (const kind of WANT_KINDS) for (const id of ["build-or-buy-mail", "a--b", "x--for", "for-changed-since", "2027-03-31"])
    assert.deepEqual(wantIn(requestIdFor(PolicyException, { type: Policy, id, for: kind })), { wants: "policy-exception", about: { type: "policy", id, for: kind } });
  assert.deepEqual(wantIn(requestIdFor(DecisionRecord, mail)), { wants: "decision-record", about: { type: "decision-record", id: "build-or-buy-mail" } });
});

/** No text at all, but only the kinds of the list, is a kind to the compiler: this line stops compiling when it is not so. */
const CLOSED: string extends WantKind ? false : true = true;

test("a kind outside the list is refused: no free text, no asker and no date", () => {
  assert.equal(CLOSED, true);
  for (const kind of ["cheaper", "", "8-5-1-1", "2027-03-31", "changed-since--for-changed-since", "Changed-since", "toString"]) {
    assert.throws(() => requestIdFor(DecisionRecord, { ...mail, for: kind as WantKind }), { _tag: "Refused" }, kind);
    assert.equal(wantIn(`wants-decision-record--decision-record--build-or-buy-mail--for-${kind}`), null, kind);
  }
});

test("a record whose id would read as a kind is refused, so no two wants share a name", () => {
  assert.throws(() => requestIdFor(DecisionRecord, { type: DecisionRecord, id: "mail--for-changed-since" }), { _tag: "Refused" });
  assert.throws(() => requestIdFor(DecisionRecord, { type: DecisionRecord, id: "mail--for-rent", for: "changed-since" }), { _tag: "Refused" });
});

// A request for what falls due again has its due day before the subject: wants-<type>--<day>--<subject type>--<id> (EE-600).
test("a kind and a due day cannot be read as each other: the day stands before the subject, the kind after it", () => {
  const dated = "wants-ip-asset--2027-03-31--ip-asset--test-mark";
  const undated = WANT_KINDS.flatMap((kind) => ["test-mark", "2027-03-31", "2027-03-31--test-mark"].map((id) => requestIdFor(PolicyException, { type: Policy, id, for: kind })));
  for (const name of undated) assert.doesNotMatch(name, /^wants-[a-z0-9]+(?:-[a-z0-9]+)*--\d{4}-\d{2}-\d{2}--/, name);
  for (const kind of WANT_KINDS) for (const name of [dated, `${dated}--for-${kind}`]) assert.notEqual(wantIn(name)?.about?.type, "2027-03-31", name);
  assert.equal(readDataModel().records.some((r) => /^\d/.test(r.id)), false, "no record type begins as a day does");
});

test("a stated record does not answer a want of a kind, because it does not say that the thing was done", () => {
  const decision = { id: mail.id, value: { id: mail.id, question: "TEST ONLY", status: "open" } }, exception = { id: "taxi", value: { id: "taxi", policy: "expenses" } };
  assert.equal(isAnsweredBy(requestIdFor(DecisionRecord, mail), DecisionRecord, decision), true);
  for (const kind of WANT_KINDS) {
    assert.equal(isAnsweredBy(requestIdFor(DecisionRecord, { ...mail, for: kind }), DecisionRecord, decision), false, "the decision was there when it was asked for");
    assert.equal(isAnsweredBy(requestIdFor(PolicyException, { ...about("expenses"), for: kind }), PolicyException, exception), false);
  }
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

/** A test process with one task that asks for one want, the way a function's program does: it looks for the request by its name, joins the one that stands by adding itself to `basis`, and writes it otherwise. */
const asker = (element: string, kind?: WantKind) => {
  const id = requestIdFor(DecisionRecord, { ...mail, ...(kind ? { for: kind } : {}) }), from = `${element}.1`;
  const asked = (rs: readonly Rec[] = []): boolean => rs.some((r) => r.id === id && (r.value["basis"] as readonly string[]).includes(from));
  return program({ id: element, level: 3 }, {
    maxTries: 1,
    activities: { [from]: activity({ title: `TEST ONLY: ask from ${from}`, entry: has(placeOf(DecisionRecord)),
      exit: { says: "its want stands, with it among the askers", reads: [REQUESTS], check: (f) => ({ ok: asked(f.records.get(REQUESTS)), why: `${id} for ${from}` }) },
      tasks: { [`${from}.N1`]: task.code.compute({ title: "Ask", reads: [placeOf(DecisionRecord), REQUESTS], writes: REQUESTS, compute: (f) => {
        const standing = f.records.get(REQUESTS)?.find((r) => r.id === id);
        return [standing ? { id, value: { ...standing.value, basis: [...standing.value["basis"] as readonly string[], from] } }
          : { id, value: { id, wants: DecisionRecord.id, about: `TEST ONLY: ${kind ?? "anything"} for ${mail.id}`, from, basis: [from], raised: f.today, status: "requested" } }];
      } }) } }) },
  });
};

/** Magnanimity with one open test decision, the askers run in it one after the other through the real router, and the requests that then stand, each with its askers. */
const standing = async (...askers: readonly ReturnType<typeof asker>[]): Promise<Record<string, unknown>> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-want-kinds-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  try {
    put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
    put(`decisions/${mail.id}.decision.json`, { id: mail.id, question: "TEST ONLY: build the mail tool or buy one?", status: "open" });
    for (const p of askers) {
      const rt = ManagedRuntime.make(programLayer(p, dir, {}, layerMemory));
      try { const t = await rt.runPromise(runProgram(p, dir)); assert.equal(t.outcome, "done", `${t.process}: ${t.why}`); } finally { await rt.dispose(); }
    }
    return Object.fromEntries(readdirSync(join(dir, REQUESTS)).toSorted().map((f) => { const r = JSON.parse(readFileSync(join(dir, REQUESTS, f), "utf8")) as Request; return [r.id, { from: r.from, basis: r.basis, status: r.status }]; }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const one = (from: string, ...joined: readonly string[]) => ({ from, basis: [from, ...joined], status: "requested" });
const NAME = `wants-decision-record--decision-record--${mail.id}`;

test("one activity that wants a decision and one that wants a new look at it ask twice", async () => {
  assert.deepEqual(await standing(asker("8.2.3"), asker("8.5.1", "changed-since")), {
    [NAME]: one("8.2.3.1"), [`${NAME}--for-changed-since`]: one("8.5.1.1"),
  });
});

test("two activities that want the same thing of one decision still ask once, with a kind and with none", async () => {
  assert.deepEqual(await standing(asker("8.2.3", "changed-since"), asker("8.5.3", "changed-since")), { [`${NAME}--for-changed-since`]: one("8.2.3.1", "8.5.3.1") });
  assert.deepEqual(await standing(asker("8.2.3"), asker("8.5.3")), { [NAME]: one("8.2.3.1", "8.5.3.1") });
});

test("a name may hold both the day a thing falls due and what is wanted of the record, and is read back whole", () => {
  const about = { type: Policy, id: "expenses", for: "changed-since", nth: 2 } as const, id = requestIdFor(PolicyException, about, "2027-03-31");
  assert.equal(id, "wants-policy-exception--2027-03-31--policy--expenses--for-changed-since--2");
  assert.deepEqual(wantIn(id), { wants: "policy-exception", about: { type: "policy", id: "expenses", for: "changed-since", nth: 2 }, due: "2027-03-31" });
  assert.deepEqual(wantIn(requestIdFor(PolicyException, { type: Policy, id: "expenses" }, "2027-03-31")), { wants: "policy-exception", about: { type: "policy", id: "expenses" }, due: "2027-03-31" });
  assert.equal(isAnsweredBy(requestIdFor(PolicyException, { type: Policy, id: "expenses" }, "2027-03-31"), PolicyException, { id: "x", value: { id: "x", policy: "expenses" } }), false);
  assert.throws(() => requestIdFor(PolicyException, { type: Policy, id: "expenses" }, "2027-02-30"), /not a day/);
  assert.throws(() => requestIdFor(PolicyException, undefined, "2027-03-31"), /names no record that falls due/);
});
