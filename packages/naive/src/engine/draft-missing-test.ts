// A record in draft does not count where a prerequisite or the prerequisites lock asks whether a record exists (EE-496,
// EE-217; B7, docs/master/B7-ownership-and-master-records/record-draft.md, DR-10). The reader is told it is a draft and
// what is still to fill.
//
//   node packages/naive/src/engine/draft-missing-test.ts
//
// Frozen by build spec draft-reads-as-missing (docs/master/builds/draft-reads-as-missing.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runSync } from "../core/effect/run.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Policy } from "../records/types/policy.record.ts";
import { Vision } from "../records/types/vision.record.ts";
import { recordTypeOfPattern } from "./folder-files.ts";
import { blockedWrite, gatherFacts, judge, prerequisitesOf, type Requirement } from "./prerequisites.ts";
import { canBeDraft, draftsLine, readsAsMissing } from "./record-draft.ts";

const GOALS = "strategy/goals";
const goalRef: Requirement = { kind: "record", ref: GOALS };
const file = (id: string) => `${GOALS}/${id}.json`;
const gaps = { id: "first", status: "proposed" };
const whole = { id: "first", statement: "Open a second studio", kind: "venture" };

/** A business folder holding these files, given to `use`, and removed after. A string is written as it is. */
const inFolder = <A>(files: Readonly<Record<string, unknown>>, use: (dir: string) => A): A => {
  const dir = mkdtempSync(join(tmpdir(), "draft-missing-"));
  try {
    const all = { "venture.json": { id: "kiln", name: "Kiln", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy", "products"] }, ...files };
    for (const [path, body] of Object.entries(all)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), typeof body === "string" ? body : JSON.stringify(body));
    }
    return use(dir);
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const verdict = (files: Readonly<Record<string, unknown>>, ref: Requirement = goalRef) =>
  inFolder(files, (dir) => judge([ref], runSync(gatherFacts(dir, [ref]))));

test("a draft reads as missing, and the reason names its file and each field still to fill", () => {
  const why = readsAsMissing(Goal, file("first"), gaps) ?? "";
  assert.match(why, /^strategy\/goals\/first\.json is in draft/);
  assert.match(why, /still to fill: statement, kind$/);
});
test("a complete draft still reads as missing, because only leaving draft makes it count", () => {
  assert.match(readsAsMissing(Goal, file("first"), { ...whole, status: "proposed" }) ?? "", /is in draft.*nothing is still to fill/);
});
test("a draft whose value is wrong says so, and is not called ready", () => {
  const why = readsAsMissing(Goal, file("first"), { ...whole, statement: 7, status: "proposed" }) ?? "";
  assert.match(why, /is in draft.*fails its schema/);
  assert.doesNotMatch(why, /nothing is still to fill/);
});
test("a record that is not in draft is never read as missing: live, silent, of a type with no draft state, or of no type", () => {
  assert.notEqual(readsAsMissing(Goal, file("first"), gaps), null);
  assert.equal(readsAsMissing(Goal, file("first"), { ...whole, status: "active" }), null);
  assert.equal(readsAsMissing(Goal, file("first"), whole), null);
  assert.equal(readsAsMissing(DecisionRecord, "decisions/d.json", { id: "d", status: "draft" }), null);
  assert.equal(readsAsMissing(null, "notes/x.json", gaps), null);
});
test("a type can be in draft when its kind has a state at the stage proposed", () => {
  assert.deepEqual([Goal, Policy, DecisionRecord, Vision].map(canBeDraft), [true, true, false, false]);
  assert.equal(canBeDraft(null), false);
});
test("a route's file pattern names its record type", () => {
  assert.equal(recordTypeOfPattern(`${GOALS}/*.json`)?.id, Goal.id);
  assert.equal(recordTypeOfPattern(`${GOALS}/*.json`)?.schema, Goal.schema);
  assert.equal(recordTypeOfPattern("no/such/place/*.json"), null);
});
test("many drafts are named up to three, with a count of the rest", () => {
  assert.equal(draftsLine(["a", "b"]), "a; b");
  assert.equal(draftsLine(["a", "b", "c", "d", "e"]), "a; b; c; and 2 more in draft");
  assert.equal(draftsLine([]), "");
});

test("a prerequisite whose record is only a draft is not met, and its reason points at the draft", () => {
  const p = verdict({ [file("first")]: gaps });
  assert.equal(p.met, false);
  assert.equal(p.missing[0]?.state, "missing");
  assert.match(p.missing[0]?.why ?? "", /^no record is live at strategy\/goals: strategy\/goals\/first\.json is in draft.*still to fill: statement, kind$/);
  assert.doesNotMatch(p.missing[0]?.why ?? "", /write it/, "it exists, so nobody is told to write it");
});
test("the same record completed is still a draft, and out of draft it is met", () => {
  assert.equal(verdict({ [file("first")]: { ...whole, status: "proposed" } }).met, false);
  assert.equal(verdict({ [file("first")]: { ...whole, status: "active" } }).met, true);
});
test("a live record put back to draft is not met on the next read", () => {
  inFolder({ [file("first")]: { ...whole, status: "active" } }, (dir) => {
    const met = () => judge([goalRef], runSync(gatherFacts(dir, [goalRef]))).met;
    assert.equal(met(), true);
    writeFileSync(join(dir, file("first")), JSON.stringify({ ...whole, status: "proposed" }));
    assert.equal(met(), false);
  });
});
test("one live record is enough, whatever else is in draft beside it", () => {
  assert.equal(verdict({ [file("a-draft")]: { ...gaps, id: "a-draft" }, [file("live")]: { ...whole, id: "live", status: "active" } }).met, true);
  assert.equal(verdict({ [file("a-draft")]: { ...gaps, id: "a-draft" } }).met, false);
});
test("a prerequisite on one record by its id reads that record", () => {
  const files = { [file("first")]: gaps, [file("live")]: { ...whole, id: "live", status: "active" } };
  assert.equal(verdict(files, { kind: "record", ref: `${GOALS}/live` }).met, true);
  assert.match(verdict(files, { kind: "record", ref: `${GOALS}/first` }).missing[0]?.why ?? "", /first\.json is in draft/);
});
test("a record of a type that can be a draft and cannot be read does not count, because nothing says it is live", () => {
  const p = verdict({ [file("first")]: "{ not json" });
  assert.equal(p.met, false);
  assert.match(p.missing[0]?.why ?? "", /first\.json cannot be read/);
});
test("a missing record is still missing in the words it had, and a type with no draft state is live as before", () => {
  assert.match(verdict({}).missing[0]?.why ?? "", /no record is live at strategy\/goals: write it/);
  assert.equal(verdict({ "strategy/problem.json": { status: "draft" } }, { kind: "record", ref: "strategy/problem" }).met, true);
  assert.equal(verdict({ [file("first")]: gaps }).met, false);
});
test("the lock on a program and on a route it writes holds on a draft, for its reason", () => {
  const rest = { "strategy/problem.json": { venture: "kiln" }, "strategy/icp/primary.json": { id: "primary" } };
  const about = (dir: string) => prerequisitesOf(dir, "products/2.1.1").missing.find((m) => m.ref === GOALS);
  inFolder({ ...rest, [file("first")]: gaps }, (dir) => {
    assert.match(about(dir)?.why ?? "", /first\.json is in draft/);
    assert.match(blockedWrite(dir, { route: "product/kiln", table: "product/[id]" })?.why ?? "", /first\.json is in draft/);
  });
  inFolder({ ...rest, [file("first")]: { ...whole, status: "active" } }, (dir) => assert.equal(about(dir), undefined));
});
