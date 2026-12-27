// The shared gap answers of record types: each rule is broken on a copy of one lifecycle, and the check still fails
// for a type whose own answers are missing (EE-341).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkGapTable, gapErrors, sharedIn, tablesIn, type Subject } from "./check-gap-table.ts";
import { ownRows, SHARED_HEADING, type OwnRow, type RecordKind } from "./shared-gap-rows.ts";
import { runMain } from "../../../effect-base/src/run.ts";

const person = { by: { who: "person" } }, code = { by: { who: "code-or-person" } }, outside = { by: { who: "system", id: "sync" } };
/** A request someone drafts, a person approves and a person closes: every shared answer holds for it, so it owes only question 10. */
const plain: RecordKind = {
  id: "leave",
  states: { absent: { stage: "absent" }, draft: { stage: "proposed" }, approved: { stage: "open" }, taken: { stage: "done", absorbing: true }, cancelled: { stage: "gone", absorbing: true } },
  events: { create: code, approve: person, take: person, cancel: person },
  moves: [
    { from: "absent", on: "create", to: "draft" }, { from: "draft", on: "approve", to: "approved" },
    { from: "approved", on: "take", to: "taken" }, { from: ["draft", "approved"], on: "cancel", to: "cancelled" },
  ],
};
const numbers = (rows: readonly OwnRow[]) => rows.map((r) => r.n);

const FILE = "docs/master/C2-7-x/README.md";
const row = (n: number) => `| ${n} | answered | [s1](#s1) |`;
const table = (heading: string, rows: readonly number[]) => [`### ${heading}`, "", "| # | State | Answer |", "|---|---|---|", ...rows.map(row), ""].join("\n");
const kinds = ["leave", "worker"], subjects: Subject[] = ["kind:leave", "kind:worker"];
const worker = table("Gap table for the `worker` kind", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const errorsOf = (text: string, own: readonly OwnRow[], missing: readonly string[] = []) =>
  gapErrors(subjects, kinds, tablesIn(FILE, "C2.7", text + worker), { missing }, new Set(), new Map([["leave", own]])).join("\n");
const ten: OwnRow = { n: 10, why: "two of it are about the same thing" }, five: OwnRow = { n: 5, why: "sync answers" };

test("a lifecycle a person moves, with an end, leaves one question to the type: when two of it are the same", () => {
  const own = ownRows(plain);
  assert.deepEqual(numbers(own), [10]);
  assert.match(own[0]!.why, /same thing/);
});
test("a type that starts itself answers what starts it", () => {
  assert.deepEqual(numbers(ownRows({ ...plain, states: { ...plain.states, draft: { stage: "proposed", timers: [{}] } } })), [3, 10]);
  assert.deepEqual(numbers(ownRows({ ...plain, raises: () => [] })), [3, 10]);
});
test("a type that waits for a system or a party outside answers what happens when it never answers", () => {
  const own = ownRows({ ...plain, events: { ...plain.events, take: outside } });
  assert.deepEqual(numbers(own), [5, 10]);
  assert.match(own[0]!.why, /approved.*sync/);
  assert.deepEqual(numbers(ownRows({ ...plain, events: { ...plain.events, create: outside } })), [10], "an outside report that starts it is no wait");
});
test("a type that is done with no person's yes answers how a wrong one is caught", () => {
  assert.deepEqual(numbers(ownRows({ ...plain, events: { ...plain.events, approve: code, take: code } })), [7, 10]);
  assert.deepEqual(numbers(ownRows({ ...plain, events: { ...plain.events, take: code } })), [10], "a person approved it on the way");
});
test("a type with a state that never reaches an end answers what stopping part way means", () => {
  const own = ownRows({ ...plain, states: { ...plain.states, approved: { stage: "open" } }, moves: plain.moves.slice(0, 2) });
  assert.deepEqual(numbers(own), [10, 11]);
  assert.match(own[1]!.why, /draft/);
});
test("a record type fails until its own question is answered, and its table holds only that", () => {
  assert.match(errorsOf("", [ten]), /kind:leave: no gap table.*row 10.*about the same thing/);
  assert.equal(errorsOf(table("Gap table for the `leave` kind", [10]), [ten]), "");
});
test("a table that leaves out one of the type's own rows fails and names it", () => {
  assert.match(errorsOf(table("Gap table for the `leave` kind", [10]), [five, ten]), /row 5 .*sync answers/);
  assert.equal(errorsOf(table("Gap table for the `leave` kind", [5, 10]), [five, ten]), "");
});
test("a type may answer more than its own rows, each once and in order, and each row still needs its proof", () => {
  assert.equal(errorsOf(table("Gap table for the `leave` kind", [9, 10]), [ten]), "");
  assert.match(errorsOf(table("Gap table for the `leave` kind", [10, 9]), [ten]), /in order/);
  assert.match(errorsOf(table("Gap table for the `leave` kind", [10, 10]), [ten]), /in order/);
  assert.match(errorsOf(table("Gap table for the `leave` kind", [10, 13]), [ten]), /in order/);
  assert.match(errorsOf("### Gap table for the `leave` kind\n\n| # | State | Answer |\n|---|---|---|\n| 10 | answered | section 1 |\n", [ten]), /row 10: answered, but the answer has no link/);
});
test("a hand-written kind still answers all twelve", () => {
  const text = table("Gap table for the `worker` kind", [10]);
  assert.match(gapErrors(subjects, kinds, tablesIn(FILE, "C2.7", text), { missing: [] }, new Set(), new Map([["leave", []]])).join("\n"), /rows must be 1 to 12 in order/);
});
test("a listed record type still leaves the list once its own rows are answered", () => {
  assert.equal(errorsOf("", [ten], ["kind:leave"]), "");
  assert.match(errorsOf(table("Gap table for the `leave` kind", [10]), [ten], ["kind:leave"]), /kind:leave: listed .*has a gap table now/);
});
test("the shared table owes all twelve rows, and without it no shared answer counts", () => {
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  assert.deepEqual(sharedIn("# nothing", new Set()).table, null);
  assert.match(sharedIn("# nothing", new Set()).errors.join(), /no table under "Shared gap table for record types"/);
  const short = sharedIn(table(SHARED_HEADING, all.slice(1)), new Set());
  assert.equal(short.table, null);
  assert.match(short.errors.join(), /rows must be 1 to 12 in order/);
  assert.equal(sharedIn(table("Gap table", [1]) + table(SHARED_HEADING, all), new Set()).table?.rows.length, 12);
});
test("the repository passes with the shared table in place", async () => {
  const r = await runMain(checkGapTable);
  assert.ok(r);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.shared?.rows.map((x) => x.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.ok(r.shared?.heading.includes(SHARED_HEADING));
  assert.ok(r.own.size > 0 && [...r.own.values()].every((rows) => rows.some((x) => x.n === 10)));
});
