// The two-way check between a program and its element, each rule broken on a small copy: what the program reads and
// writes is in the element's contract, and a program with no hole left performs all of it.
import assert from "node:assert/strict";
import { open, type Element, type Input, type Output } from "../functions/metamodel/element.ts";
import { activity, process as programOf, task, unchecked, unwritten, type Activity, type Program } from "../engine/program/program.ts";
import { contractProblems, placesOf, readProblems, typeOfPlace, type RouteRow } from "./check-programs.ts";
import { elementId } from "../core/element-id.ts";
import { Competitor } from "../records/types/competitor.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { IndustryAnatomy } from "../records/types/industry-anatomy.record.ts";
import { CompetitiveLandscape } from "../records/types/competitive-landscape.record.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const routes: RouteRow[] = [
  { kind: "record", route: "strategy/goals", record: "goal" },
  { kind: "record", route: "purpose/competitor", record: "competitor" },
  { kind: "record", route: "purpose/competitor/open", record: "competitor", view_of: "purpose/competitor" },
  { kind: "record", route: "industries", record: "industry-anatomy" },
  { kind: "record", route: "strategy/core", record: "venture-core", view_of: "venture" },
  { kind: "command", route: "strategy/run" },
];
const typeOf = (place: string) => typeOfPlace(routes, place);
const stored = (record: Output["record"]): Output => ({ record, type: "stored", place: "inside" });
const read = (record: Input["record"]): Input => ({ record, place: "inside" });
const el = (inputs: Element["inputs"], outputs: Element["outputs"]): Element =>
  ({ ...open({ id: "1.1.1", level: 3, parent: elementId("1.1"), pcf_id: null }), inputs, outputs });
const prompt = { id: "p", text: "Write it." };
const guard = { says: "ready", reads: ["strategy/goals"], holds: () => true };
const check = { says: "done", reads: ["purpose/competitor"], check: () => ({ ok: true, why: "" }) };
const draft = (reads: readonly string[], writes: string) => task.worker.generate({ title: "Draft", reads, writes, schema: "competitor.schema.json", prompt });
const whole = (tasks: Activity["tasks"], over: Partial<Activity> = {}): Program =>
  programOf({ id: "1.1.1", level: 3 }, { activities: { "1.1.1.1": activity({ title: "a", entry: guard, exit: check, tasks, ...over }) } });
const contract = el([read(Goal)], [stored(Competitor)]);
const good = whole({ "1.1.1.1.N1": draft(["strategy/goals"], "purpose/competitor") });

test("a place names the record type listed there, an item route names the same type, a part of venture.json names its own, and a view, a command or an unknown place names none", () => {
  assert.equal(typeOf("purpose/competitor"), "competitor");
  assert.equal(typeOf("purpose/competitor/[id]"), "competitor");
  assert.equal(typeOf("purpose/competitor/open"), null);
  assert.equal(typeOf("strategy/core"), "venture-core");
  assert.equal(typeOf("strategy/run"), null);
  assert.equal(typeOf("nowhere"), null);
});

test("a place the runner finds nothing at is refused, and a part of venture.json it has a reader for is not", () => {
  const at = (place: string) => programOf({ id: "1.1.1", level: 3 }, { inputs: [{ type: place, required: true }], activities: {} });
  const rows = [
    { kind: "record", route: "strategy/goals", record: "goal", files: ["strategy/goals/*.json"] },
    { kind: "record", route: "strategy/core", record: "venture-core", view_of: "venture", files: [] },
    { kind: "record", route: "strategy/mood", record: "venture-mood", view_of: "venture", files: [] },
    { kind: "record", route: "ideas", record: "idea-map", files: ["purpose/ideas/map.mdx"] },
  ];
  assert.deepEqual(readProblems([at("strategy/goals"), at("strategy/core")], rows), []);
  for (const place of ["strategy/mood", "ideas", "nowhere"]) assert.deepEqual(readProblems([at(place)], rows), [`1.1.1: reads ${place}, where the runner finds no record`]);
});

test("a program's places are what its guards, checks, tasks and inputs read and what its tasks write", () => {
  const p = programOf({ id: "1.1.1", level: 3 }, { inputs: [{ type: "industries", required: false }], activities: { "1.1.1.1": activity({ title: "a", entry: guard, exit: check, tasks: { "1.1.1.1.N1": draft(["strategy/goals"], "purpose/competitor") } }) } });
  assert.deepEqual(placesOf(p).reads, ["industries", "strategy/goals", "purpose/competitor"]);
  assert.deepEqual(placesOf(p).writes, ["purpose/competitor"]);
});

test("a written program that reads its element's inputs and writes its stored outputs has no problem", () => {
  assert.deepEqual(contractProblems(good, contract, typeOf), []);
});

test("an element whose inputs or outputs are not settled is not compared", () => {
  const wild = whole({ "1.1.1.1.N1": draft(["industries"], "industries") });
  assert.deepEqual(contractProblems(wild, el({ _tag: "Hole", reason: "x" }, [stored(Competitor)]), typeOf), []);
  assert.deepEqual(contractProblems(wild, el([read(Goal)], { _tag: "Proposed", value: [stored(Competitor)], source: "a view", p: null, grades: [] }), typeOf), []);
  assert.deepEqual(contractProblems(wild, undefined, typeOf), []);
});

test("a task that reads a record type the element does not name fails, and reading the element's own output passes", () => {
  const p = whole({ "1.1.1.1.N1": draft(["strategy/goals", "industries"], "purpose/competitor") });
  assert.match(contractProblems(p, contract, typeOf).join("\n"), /1\.1\.1: reads industry-anatomy, which its element's inputs and outputs do not name/);
  assert.deepEqual(contractProblems(whole({ "1.1.1.1.N1": draft(["strategy/goals", "purpose/competitor"], "purpose/competitor") }), contract, typeOf), []);
});

test("a task that writes a record type that is not an output fails, an input included", () => {
  const p = whole({ "1.1.1.1.N1": draft(["strategy/goals"], "purpose/competitor"), "1.1.1.1.N2": draft(["strategy/goals"], "strategy/goals") });
  assert.match(contractProblems(p, contract, typeOf).join("\n"), /1\.1\.1: writes goal, which its element's outputs do not name/);
});

test("a place the route table gives no record type fails", () => {
  const p = whole({ "1.1.1.1.N1": draft(["strategy/goals", "nowhere"], "purpose/competitor") });
  assert.match(contractProblems(p, contract, typeOf).join("\n"), /1\.1\.1: names the place nowhere, where the route table lists no record type/);
});

test("a program with no hole left that writes no task for a stored output fails; a carried write counts, by route or by handle; a computed output and an outside output need no task", () => {
  const two = el([read(Goal)], [stored(Competitor), stored(IndustryAnatomy)]);
  assert.match(contractProblems(good, two, typeOf).join("\n"), /1\.1\.1: its element declares the stored output industry-anatomy, and no task writes it/);
  const carriedByRoute = { ...good, writes: ["industries/[id]"] } as unknown as Program;
  const carriedByHandle = { ...good, writes: [IndustryAnatomy] } as unknown as Program;
  assert.deepEqual(contractProblems(carriedByRoute, two, typeOf), []);
  assert.deepEqual(contractProblems(carriedByHandle, two, typeOf), []);
  const others = el([read(Goal)], [stored(Competitor), { record: CompetitiveLandscape, type: "computed", place: "inside" }, { record: IndustryAnatomy, type: "stored", place: "outside" }]);
  assert.deepEqual(contractProblems(good, others, typeOf), []);
});

test("a program with no hole left that never reads a declared input fails", () => {
  const two = el([read(Goal), read(IndustryAnatomy)], [stored(Competitor)]);
  assert.match(contractProblems(good, two, typeOf).join("\n"), /1\.1\.1: its element declares the input industry-anatomy, and nothing in the program reads it/);
});

test("a program that still has a hole is not held to the outputs and inputs it does not reach yet, and is still held to what it does name", () => {
  const two = el([read(Goal), read(IndustryAnatomy)], [stored(Competitor), stored(IndustryAnatomy)]);
  const open1 = whole({ "1.1.1.1.N1": draft(["strategy/goals"], "purpose/competitor") }, { entry: unwritten });
  assert.deepEqual(contractProblems(open1, two, typeOf), []);
  const open2 = whole({ "1.1.1.1.N1": draft(["strategy/goals"], "strategy/goals") }, { exit: unchecked });
  assert.equal(contractProblems(open2, two, typeOf).length, 1);
});

for (const [name, ok] of results) console.log(`${ok ? "ok" : "FAIL"} ${name}`);
const failed = results.filter(([, ok]) => !ok).length;
console.log(`${results.length - failed} pass, ${failed} fail`);
if (failed > 0) process.exit(1);
