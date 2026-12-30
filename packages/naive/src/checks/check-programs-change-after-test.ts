// A type of which one process asks for changes after the hand-over has exactly one that closes those requests (EE-654, B15
// condition AE-12): a later process, or the owner's question inside the process that asks.
//   node packages/naive/src/checks/check-programs-change-after-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems } from "../engine/action-controls.ts";
import { modify, placeOf } from "../engine/program/acts.ts";
import { asksForChange, changeAsked, closesChanges, ownerLooks } from "../engine/program/change-after.ts";
import { activity, process, task, unchecked, unwritten, type IdStarts, type Program, type Task } from "../engine/program/program.ts";
import { Request } from "../records/types/request.record.ts";
import { Service } from "../records/types/service.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { asWritten, unclosedChanges } from "./check-programs.ts";

const program = (id: string, tasks: Readonly<Record<string, Task>>): Program => process({ id: elementId(id), level: 3 }, { activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks }) }, triggers: [changeAsked(Service)], inputs: [] });
const asks = (id: string): Readonly<Record<string, Task>> => asksForChange(Service, { activity: `${id}.N1`, from: 1, mine: { field: "status", is: ["proposed"] }, moved: () => [] });
const work = task.code.compute({ title: "Do it", act: modify(Service, ["description"]), reads: [Service], mayRead: [Request], compute: () => [] });
const later = (id: string): Program => program(id, { [`${id}.N1.N1`]: work, [`${id}.N1.N2`]: closesChanges(Service, `${id}.N1.N1`) });

test("one process asks and one later process closes", () => {
  assert.deepEqual(unclosedChanges([program("8.2.1", asks("8.2.1")), later("8.2.3")]), []);
});
test("a type nobody closes is refused, and so is one two processes close", () => {
  assert.match(unclosedChanges([program("8.2.1", asks("8.2.1"))]).join("\n"), /^8\.2\.1 asks for changes to a service after it was handed on, and no process closes those requests/);
  assert.match(unclosedChanges([program("8.2.1", asks("8.2.1")), later("8.2.3"), later("8.2.4")]).join("\n"), /8\.2\.3 and 8\.2\.4 both close/);
});
test("the owner's question closes them where no later process does, and not beside one", () => {
  const owner = program("8.2.1", { ...asks("8.2.1"), "8.2.1.N1.N3": ownerLooks(Service) });
  assert.deepEqual(unclosedChanges([owner]), []);
  assert.match(unclosedChanges([owner, later("8.2.3")]).join("\n"), /8\.2\.1 and 8\.2\.3 both close/);
});
test("two processes may each close for records of their own, named by how their ids begin", () => {
  const ask = (id: string, ids: IdStarts): Readonly<Record<string, Task>> => asksForChange(Service, { activity: `${id}.N1`, from: 1, ids, mine: { field: "status", is: ["proposed"] }, moved: () => [] });
  const close = (id: string, ids?: IdStarts): Program => program(id, { [`${id}.N1.N1`]: work, [`${id}.N1.N2`]: closesChanges(Service, `${id}.N1.N1`, ids) });
  const site = program("8.2.1", { ...ask("8.2.1", ["site-"]), "8.2.1.N1.N3": ownerLooks(Service, ["site-"]) }), desk = program("8.3.1", ask("8.3.1", ["desk-"]));
  assert.deepEqual(unclosedChanges([site, desk, close("8.2.3", ["desk-"])]), []);
  assert.match(unclosedChanges([site, desk]).join("\n"), /^8\.3\.1 asks for changes to a service whose id begins with desk- after it was handed on, and no process closes those requests/);
  assert.match(unclosedChanges([site, desk, close("8.2.3", ["desk-new-"])]).join("\n"), /8\.3\.1 asks for changes/, "one that closes only some of them leaves the rest");
  assert.match(unclosedChanges([site, desk, close("8.2.3", ["desk-"]), close("8.2.4", ["desk-new-"])]).join("\n"), /8\.2\.3 and 8\.2\.4 both close/);
  assert.match(unclosedChanges([site, desk, close("8.2.3")]).join("\n"), /8\.2\.1 and 8\.2\.3 both close/, "one that names no ids closes them all");
  assert.match(unclosedChanges([program("8.2.1", asks("8.2.1")), close("8.2.3", ["desk-"])]).join("\n"), /8\.2\.1 asks for changes to a service after/, "one that asks about any record needs one that closes for any");
});
test("a process that closes what nobody asks for is refused", () => {
  assert.match(unclosedChanges([later("8.2.3")]).join("\n"), /^8\.2\.3 closes requests for changes to a service, and no process asks for one/);
});
test("the step that closes one works after a step of its own process that reads the requests", () => {
  const lone = program("8.2.3", { "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
  assert.match(unclosedChanges([program("8.2.1", asks("8.2.1")), lone]).join("\n"), /8\.2\.3\.N1\.N2 closes them after 8\.2\.3\.N1\.N1, which reads no request/);
});
test("the step that did the work changes the record itself", () => {
  const typeOf = (place: string): string => place === placeOf(Budget) ? Budget.id : Service.id;
  const aside = task.code.compute({ title: "Do something else", act: modify(Budget, ["title"]), reads: [Service, Request], compute: () => [] });
  const beside = program("8.2.3", { "8.2.3.N1.N1": aside, "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") }), asking = program("8.2.1", asks("8.2.1"));
  assert.match(unclosedChanges([asking, beside], typeOf).join("\n"), /^8\.2\.3\.N1\.N2 closes them after 8\.2\.3\.N1\.N1, which changes a budget and no service/);
  assert.deepEqual(unclosedChanges([asking, later("8.2.3")], typeOf), []);
});
test("asking and closing are no clash, though both change the request", () => {
  const typeOf = (place: string): string => place === placeOf(Service) ? Service.id : place === placeOf(Request) ? Request.id : place;
  const start = (p: Program): Program => ({ ...p, triggers: [{ kind: "record-state", type: Budget, state: "created" }] });
  assert.deepEqual(controlProblems(asWritten([start(program("8.2.1", asks("8.2.1"))), start(later("8.2.3"))], typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers")), []);
});
