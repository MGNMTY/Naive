// Tests a program's facts when the program names things by handle: the route a record type is written at and read
// from comes from the route table, and a required process becomes its program key.
import assert from "node:assert/strict";
import { factOf, placeRouteOf, writeRouteOf, type Names, type RouteRow } from "./facts.ts";
import { create, modify } from "./acts.ts";
import { activity, process as programOf, task, unchecked, unwritten } from "./program.ts";
import { elementId } from "../../core/element-id.ts";
import { Competitor } from "../../records/types/competitor.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Metric } from "../../records/types/metric.record.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const routes: RouteRow[] = [
  { kind: "record", route: "strategy/goals", record: "goal", collection: "list" },
  { kind: "record", route: "strategy/goals/[id]", record: "goal", collection: "item" },
  { kind: "record", route: "strategy/goals/open", record: "goal", view_of: "strategy/goals" },
  { kind: "record", route: "support/policy", record: "support-policy" },
  { kind: "view", route: "strategy/board", record: "goal" },
  { kind: "record", route: "strategy/core", record: "venture-core", view_of: "venture" },
];

test("a collection is written at its item route and read from its list route", () => {
  assert.equal(writeRouteOf(routes, "goal"), "strategy/goals/[id]");
  assert.equal(placeRouteOf(routes, "goal"), "strategy/goals");
});

test("a record type with one route is written and read there", () => {
  assert.equal(writeRouteOf(routes, "support-policy"), "support/policy");
  assert.equal(placeRouteOf(routes, "support-policy"), "support/policy");
});

test("a view of a route and a route that is not a record's never stand for the type, and a type with no route has none", () => {
  assert.equal(writeRouteOf(routes.filter((r) => r.view_of !== undefined || r.kind === "view"), "goal"), null);
  assert.equal(placeRouteOf(routes, "competitor"), null);
});

test("a type that is a part of venture.json is read at its own route, and has no route a program writes it at", () => {
  assert.equal(placeRouteOf(routes, "venture-core"), "strategy/core");
  assert.equal(writeRouteOf(routes, "venture-core"), null);
});

test("a program's facts name what it writes by route and what it requires by program key and place, worked out from the handles it imports", () => {
  const names: Names = {
    routeOf: (type) => writeRouteOf(routes, type.id) ?? type.id,
    placeOf: (type) => placeRouteOf(routes, type.id) ?? type.id,
    keyOf: (p) => `strategy/${p}`,
  };
  const program = programOf({ id: elementId("1.1.2"), level: 3 }, {
    title: "Survey the market",
    activities: { "1.1.2.1": activity({ title: "Look", entry: unwritten, exit: unchecked, tasks: {} }) },
    requires: { meetings: [elementId("1.1.1")], records: [Goal] },
    writes: [Goal, Competitor],
  });
  const fact = factOf(program, "strategy", names);
  assert.deepEqual(fact.writes, ["competitor", "strategy/goals/[id]"]);
  assert.deepEqual(fact.requires, { meetings: ["strategy/1.1.1"], records: ["strategy/goals"] });
  assert.equal(fact.key, "strategy/1.1.2");
});

test("a program's acts are the types its agent's tasks create or modify: a person's act and a carried type are not among them", () => {
  const names: Names = { routeOf: (type) => type.id, placeOf: (type) => type.id, keyOf: (p) => p };
  const tasks = {
    "1.1.2.1.N1": task.code.compute({ title: "Count", act: create(Metric), reads: [], compute: () => [] }),
    "1.1.2.1.N2": task.person({ title: "Confirm", act: modify(Goal, ["status"]), reads: [Goal], asks: { id: "confirm", text: "Confirm the goal?" }, confirm: { status: "active" } }),
  };
  const program = programOf({ id: elementId("1.1.2"), level: 3 }, {
    title: "Survey the market", writes: [Competitor],
    activities: { "1.1.2.1": activity({ title: "Look", entry: unwritten, exit: unchecked, tasks }) },
  });
  assert.deepEqual(factOf(program, "strategy", names).acts, ["metric"]);
  assert.equal("acts" in factOf(programOf({ id: elementId("1.1.2"), level: 3 }, { title: "None", activities: {}, writes: [Goal] }), "strategy", names), false);
});

test("a run asks a model when a task of it writes or judges with one, or when a step is not written yet", () => {
  const names: Names = { routeOf: (type) => type.id, placeOf: (type) => type.id, keyOf: (p) => p };
  const count = task.code.compute({ title: "Count", act: create(Metric), reads: [], compute: () => [] });
  const models = (tasks: Parameters<typeof activity>[0]["tasks"]) => factOf(programOf({ id: elementId("1.1.2"), level: 3 }, {
    title: "Count", activities: { "1.1.2.1": activity({ title: "Look", entry: unwritten, exit: unchecked, tasks }) } }), "strategy", names).asks_model;
  assert.equal(models({ "1.1.2.1.N1": count }), undefined);
  assert.deepEqual(models({ "1.1.2.1.N1": count, "1.1.2.1.N2": task.hole("Write", "not written") }), ["intake", "subject"]);
  assert.deepEqual(models({}), ["intake", "subject"]);
});

for (const [name, ok] of results) console.log(`${ok ? "ok" : "FAIL"} ${name}`);
const failed = results.filter(([, ok]) => !ok).length;
console.log(`${results.length - failed} pass, ${failed} fail`);
if (failed > 0) process.exit(1);
