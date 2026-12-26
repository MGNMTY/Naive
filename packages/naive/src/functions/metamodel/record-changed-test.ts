// Acceptance tests for what an element does when a record it read gets a new version (build run-again-on-change).
// Frozen: a builder fills the bodies in record-changed.ts and puts `changed` on Input in element.ts until these pass,
// and never edits this file. Each test replays one path of docs/master/B2-the-element-contract-icom/models/record-changed.
//
// The owner has not chosen the default, which inputs run again, or what a run may do to an approved record. These tests
// hold the proposal as written. A different choice is an amendment to the build's spec, and these tests are cut again.
//   node --test packages/naive/src/functions/metamodel/record-changed-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { owed as owedName } from "../../records/record-type.ts";
import { elementId } from "../../core/element-id.ts";
import { decodeElement, hole, valueOf, type InputOnChange } from "./element.ts";
import { owedOnChange, unanswered, type GateAnswer, type Owed, type Reading, type RecordChange } from "./record-changed.ts";

/** Every failure starts with this, so a run can tell "the behaviour is absent" from a test that broke for another reason. */
const NOT_BUILT = "not built (run-again-on-change)";

const PRICE = owedName("price-list", "record-type", "a name a test uses");
const A = elementId("3.3.1"), B = elementId("3.5.2");
const input = (changed?: InputOnChange["changed"]): InputOnChange =>
  changed === undefined ? { record: PRICE, place: "inside" } : { record: PRICE, place: "inside", changed };
const reading = (element: typeof A, changed: InputOnChange["changed"] | undefined, read: number | null, approved = false): Reading =>
  ({ element, input: input(changed), read, approved });
const byPerson = (version: number): RecordChange => ({ record: "price-list", version, by: { person: "founder" } });
const one = (change: RecordChange, r: Reading): Owed => {
  const out = owedOnChange(change, [r]);
  assert.equal(out.length, 1, `${NOT_BUILT}: one reading of a changed record gets exactly one answer, and got ${out.length}`);
  return out[0]!;
};

test("an element can state what it does when an input changes, and keeps it", () => {
  const stated = (changed: unknown) => ({
    id: "3.3.1", level: 3, parent: "3.3", pcf_id: null,
    verb: { generic: hole("x"), content: hole("x") }, object: hole("x"),
    outputs: hole("x"), output_types: hole("x"), inputs: [{ record: PRICE, place: "inside", changed }], controls: hole("x"),
    mechanism: hole("x"), trigger: hole("x"), conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
  });
  for (const answer of ["raise-at-gate", "run-again", "leave"] as const) {
    const kept: readonly InputOnChange[] = valueOf(decodeElement(stated(answer)).inputs) ?? [];
    assert.equal(kept[0]?.changed, answer, `${NOT_BUILT}: an element that states ${answer} on an input keeps it when it is decoded`);
  }
  assert.throws(() => decodeElement(stated("sometimes")), `${NOT_BUILT}: an answer that is not one of the three is refused`);
});

test("silence: an input that states nothing is raised at the next gate, never passed over", () => {
  // RecordChangedSilence.cfg: b reads version 1, a person writes version 2, and nothing is recorded for b.
  const got = one(byPerson(2), reading(B, undefined, 1));
  assert.deepEqual(got, { _tag: "RaiseAtGate", element: B, record: "price-list", version: 2, declared: false },
    `${NOT_BUILT}: an input that states nothing takes the default, the gate, and says the default answered`);
});

test("an input that says raise-at-gate is raised, and says the input declared it", () => {
  assert.deepEqual(one(byPerson(2), reading(A, "raise-at-gate", 1)), { _tag: "RaiseAtGate", element: A, record: "price-list", version: 2, declared: true },
    `${NOT_BUILT}: a declared raise-at-gate is an item for the gate`);
});

test("an input that says run-again asks for one run, keyed by element, record type and version", () => {
  assert.deepEqual(one(byPerson(2), reading(B, "run-again", 1)), { _tag: "RunAgain", element: B, record: "price-list", version: 2, key: "3.5.2:price-list:2", approved: null },
    `${NOT_BUILT}: a declared run-again asks the run mechanism for one run on the new version`);
});

test("twice: the same change asked twice is one run", () => {
  // RecordChangedTwice.cfg: the ask for version 2 is delivered a second time after b already ran on it.
  const first = one(byPerson(2), reading(B, "run-again", 1)), second = one(byPerson(2), reading(B, "run-again", 1));
  assert.equal(first._tag, "RunAgain", `${NOT_BUILT}: the first delivery asks for a run`);
  assert.deepEqual(second, first, `${NOT_BUILT}: a second delivery before the run gives the same key, so the run mechanism joins it to the first`);
  assert.deepEqual(one(byPerson(2), reading(B, "run-again", 2)), { _tag: "LeftAlone", element: B, record: "price-list", version: 2, why: "already-read" },
    `${NOT_BUILT}: once the element has read version 2, a delivery of the same ask starts nothing`);
});

test("overwrite: a run asked for never replaces a record a person approved", () => {
  // RecordChangedOverwrite.cfg: a person approved b's result, then the record changed and b ran again over it.
  const got = one(byPerson(2), reading(B, "run-again", 1, true));
  assert.equal(got._tag, "RunAgain", `${NOT_BUILT}: the run is still asked for`);
  assert.equal(got._tag === "RunAgain" ? got.approved : undefined, "wait-beside",
    `${NOT_BUILT}: the new result waits beside the approved record for a person`);
});

test("self start: an element's own write to its own input is left alone, whatever the input says", () => {
  // RecordChangedSelfStart.cfg: b writes version 2 itself and is asked to run again for it.
  const own: RecordChange = { record: "price-list", version: 2, by: { element: B } };
  for (const says of ["run-again", "raise-at-gate", "leave", undefined] as const) {
    assert.deepEqual(one(own, reading(B, says, 1)), { _tag: "LeftAlone", element: B, record: "price-list", version: 2, why: "own-write" },
      `${NOT_BUILT}: an element that wrote the version is owed nothing for it when its input says ${says ?? "nothing"}`);
  }
  assert.equal(one(own, reading(A, "run-again", 1))._tag, "RunAgain", `${NOT_BUILT}: another element that read the record is still asked to run`);
});

test("leaving alone is an answer: a declared leave and an element that never ran are each recorded with a reason", () => {
  assert.deepEqual(one(byPerson(2), reading(A, "leave", 1)), { _tag: "LeftAlone", element: A, record: "price-list", version: 2, why: "declared" },
    `${NOT_BUILT}: a declared leave is recorded as left alone by the input's own word`);
  assert.deepEqual(one(byPerson(2), reading(A, "run-again", null)), { _tag: "LeftAlone", element: A, record: "price-list", version: 2, why: "never-read" },
    `${NOT_BUILT}: an element that has never run reads the new version when it first runs, and is owed nothing`);
});

test("an element that is up to date is owed no run, so a gate has none to offer for it", () => {
  // The first run of RecordChanged.cfg: a person at the gate asked an element to run again for a version it had already read.
  for (const says of ["run-again", "raise-at-gate", undefined] as const) {
    assert.deepEqual(one(byPerson(3), reading(A, says, 3)), { _tag: "LeftAlone", element: A, record: "price-list", version: 3, why: "already-read" },
      `${NOT_BUILT}: an element that already read version 3 is left alone when its input says ${says ?? "nothing"}`);
  }
});

test("every reading gets exactly one answer, in the readings' order", () => {
  const readings = [reading(A, undefined, 1), reading(B, "run-again", 1, true), reading(A, "leave", 1), reading(B, "raise-at-gate", null)];
  const got = owedOnChange(byPerson(2), readings);
  assert.deepEqual(got.map((o) => [o._tag, o.element, o.record, o.version]), [
    ["RaiseAtGate", A, "price-list", 2], ["RunAgain", B, "price-list", 2], ["LeftAlone", A, "price-list", 2], ["LeftAlone", B, "price-list", 2],
  ], `${NOT_BUILT}: four readings of a changed record get four answers, each naming its element, the record type and the version`);
  assert.deepEqual(owedOnChange(byPerson(2), []), [], "a record nobody read owes nothing");
});

test("lost at the gate: a raised item with no answer is unanswered, and any of the three answers settles it", () => {
  // RecordChangedLostAtGate.cfg: an item is raised for a in phase 1 and the business moves to phase 2 with it open.
  const raised: Owed = { _tag: "RaiseAtGate", element: A, record: "price-list", version: 2, declared: false };
  const other: Owed = { _tag: "RaiseAtGate", element: B, record: "price-list", version: 2, declared: true };
  assert.deepEqual(unanswered([raised, other], []), [raised, other], `${NOT_BUILT}: with no answers every raised item is unanswered, so the phase is not left`);
  for (const answer of ["run-again", "keep", "skip"] as const) {
    const said: GateAnswer = { element: A, record: "price-list", version: 2, answer };
    assert.deepEqual(unanswered([raised, other], [said]), [other], `${NOT_BUILT}: ${answer} answers the item it names and leaves the other open`);
  }
  assert.deepEqual(unanswered([raised], [{ element: A, record: "price-list", version: 1, answer: "keep" }]), [raised],
    `${NOT_BUILT}: an answer about version 1 does not answer an item about version 2`);
  assert.deepEqual(unanswered([{ _tag: "LeftAlone", element: A, record: "price-list", version: 2, why: "declared" }], []), [], "only a raised item waits for a person at the gate");
});

test("both functions are pure: the same arguments give the same answer and nothing passed in is changed", () => {
  const readings = Object.freeze([Object.freeze(reading(A, undefined, 1)), Object.freeze(reading(B, "run-again", 1, true))]);
  const change = Object.freeze(byPerson(2));
  const first = owedOnChange(change, readings);
  assert.equal(first.length, 2, `${NOT_BUILT}: two readings get two answers`);
  assert.deepEqual(owedOnChange(change, readings), first, `${NOT_BUILT}: the same change and readings give the same answers`);
  const raised = Object.freeze(first.filter((o) => o._tag === "RaiseAtGate"));
  assert.deepEqual(unanswered(raised, Object.freeze([])), unanswered(raised, Object.freeze([])), "the same raised items and answers give the same list");
});
