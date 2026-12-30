// A step may say which records it leaves alone, by how their ids begin (B15 condition AE-3), for a process that can't list
// the names of the ones it does change. The runner refuses it those records, and the check on programs keeps it apart from a
// step that changes only them.
//   node packages/naive/src/checks/check-programs-left-alone-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems } from "../engine/action-controls.ts";
import { create, misnamed, modify, placeOf, type ModifyAct } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program } from "../engine/program/program.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Service } from "../records/types/service.record.ts";
import { asWritten } from "./check-programs.ts";

const typeOf = (place: string): string => place === placeOf(Service) ? Service.id : place;
const program = (id: string, ...acts: readonly ModifyAct[]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: Object.fromEntries(acts.map((act, i) => [`${id}.N1.N${i + 1}`, task.code.compute({ title: "set", act, reads: [], compute: () => [] })])) }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }], inputs: [],
});
const clashes = (...programs: readonly Program[]): number => controlProblems(asWritten(programs, typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers")).length;
/** Both orders, because the check names the lower id first. */
const both = (a: readonly ModifyAct[], b: readonly ModifyAct[]): readonly number[] => [clashes(program("8.2.1", ...a), program("8.2.3", ...b)), clashes(program("8.2.1", ...b), program("8.2.3", ...a))];

const spares = modify(Service, ["description"], { notIds: ["on-safety-"] });
const safety = modify(Service, ["description"], { ids: ["on-safety-"] });

test("the runner refuses a step the records it leaves alone, and lets it change every other", () => {
  assert.match(misnamed(spares, "on-safety-1") ?? "", /leaves alone a service whose id begins with on-safety-, and on-safety-1 does/);
  assert.equal(misnamed(spares, "safety-1"), null);
  assert.equal(misnamed(spares, "s-on-safety-1"), null, "only how an id begins counts");
  assert.match(misnamed(create(Service, "id", { notIds: ["on-safety-"] }), "on-safety-1") ?? "", /leaves alone/, "a new record as well");
});
test("a step that says both is held to both", () => {
  const some = modify(Service, ["description"], { ids: ["on-"], notIds: ["on-safety-"] });
  assert.equal(misnamed(some, "on-price-1"), null);
  assert.match(misnamed(some, "on-safety-1") ?? "", /leaves alone/);
  assert.match(misnamed(some, "price-1") ?? "", /whose id begins with on-/);
});
test("it is no clash with a step that changes only those records", () => {
  assert.deepEqual(both([spares], [safety]), [0, 0]);
  assert.deepEqual(both([spares], [modify(Service, ["description"], { ids: ["on-safety-fire-"] })]), [0, 0], "a longer name begins the same way");
});
test("it is a clash with a step that may change any other record", () => {
  assert.deepEqual(both([spares], [modify(Service, ["description"])]), [1, 1]);
  assert.deepEqual(both([spares], [modify(Service, ["description"], { ids: ["on-"] })]), [1, 1], "a shorter name fits records it does change");
  assert.deepEqual(both([spares], [modify(Service, ["description"], { ids: ["on-safety-", "on-price-"] })]), [1, 1], "one name outside is enough");
  assert.deepEqual(both([spares], [spares]), [1, 1], "two that leave the same records alone meet on the rest");
});
test("every step of the other process counts, one by one", () => {
  assert.deepEqual(both([spares], [safety, modify(Service, ["name"])]), [0, 0]);
  assert.deepEqual(both([spares], [safety, modify(Service, ["description"])]), [1, 1]);
});
