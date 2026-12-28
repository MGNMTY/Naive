// A person's yes may write records of other types beside the one it was asked about (`puts` of a person task). The
// controls over the programs read each of those by its own act (B15 what one action sets off, condition AE-3), as the
// runner holds each to its own act.
//
//   node packages/naive/src/checks/check-programs-second-record-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { unorderedWriters } from "../engine/action-controls.ts";
import { create, modify, placeOf, type Act } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program, type Task } from "../engine/program/program.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { asWritten } from "./check-programs.ts";

const A = "9.1.1", B = "9.1.2";
const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place === placeOf(Budget) ? Budget.id : place;
const prog = (id: string, only: Task): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { [`${id}.N1.N1`]: only } }) },
  triggers: [{ kind: "request" }],
});
/** A program that writes a goal by `act`, and one that asks a person about a new budget, whose yes also writes goals by `puts`. */
const written = (act: Act, puts: readonly Act[]) => {
  const asks = task.person({ title: "ask", act: create(Budget), reads: [], asks: { id: "q", text: "Yes?" }, confirm: { status: "approved" }, puts: puts.map((x) => ({ act: x, records: () => [] })) });
  return asWritten([prog(A, task.code.compute({ title: "write", act, reads: [], compute: () => [] })), prog(B, asks)], typeOf);
};
/** The pairs with no order between the two. */
const races = (act: Act, puts: readonly Act[]): string[] => unorderedWriters(written(act, puts), [A, B]).map((r) => `${r.writers.join(" ")} ${r.record}`);
const pair = [`${A} ${B} goal`], named = modify(Goal, ["status"], { ids: ["pay-"] });

test("the names of the second record keep it apart, and a name inside the other's does not", () => {
  assert.deepEqual(races(named, [create(Goal, "id", { ids: ["go-live-"] })]), []);
  assert.deepEqual(races(named, [modify(Goal, ["status"], { ids: ["pay-late-"] })]), pair);
  assert.deepEqual(races(named, [modify(Goal, ["status"])]), pair, "an act that names no record");
});
test("a yes that creates the first record and changes the second is no program that only creates the second", () => {
  const onlyMakes = (put: Act): boolean => written(create(Goal), [put]).get(B)!.creates.has(Goal.id);
  assert.deepEqual([onlyMakes(create(Goal)), onlyMakes(modify(Goal, ["status"]))], [true, false]);
});
test("each act on the second record counts, with the fields it changes", () => {
  assert.deepEqual(races(modify(Goal, ["status"]), [modify(Goal, ["owner"])]), []);
  assert.deepEqual(races(modify(Goal, ["status"]), [modify(Goal, ["owner"]), modify(Goal, ["status"])]), pair);
});
