// Two processes may each ask a person about one field of one record (EE-618). Whichever answer comes first, the second
// question is put again by the record as it then stands, so nothing a person said is written over unseen, and nothing
// they say is dropped.
//   node packages/naive/src/engine/program/two-askers-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { modify, placeOf } from "./acts.ts";
import { activity, every, process as program, task, type PersonTask, type Program, type Rec } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

const PROJECTS = placeOf(Project), FILE = `${PROJECTS}/p-1.json`;
type Asks = Pick<PersonTask, "confirm" | "fill" | "only"> & { readonly confirm: Readonly<Record<string, unknown>> };
/** A process that asks a person for the manager of a project. */
const asker = (id: "13.2.2" | "13.2.3", how: Asks): Program => program({ id, level: 3 }, { activities: { [`${id}.N1`]: activity({
  title: "Name a manager", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null),
  tasks: { [`${id}.N1.N1`]: task.person({ title: "Name one", act: modify(Project, ["manager", ...Object.keys(how.confirm)] as ["manager"]), reads: [Project], asks: { id: "name", text: "Who manages it?" }, ...how }) },
}) } });

/** Both ask about one project. The first in `order` is answered, then the other. */
const race = async (order: readonly [0 | 1, 0 | 1], how: readonly [Asks, Asks], says = "Second Manager") => {
  const dir = mkdtempSync(join(tmpdir(), "naive-two-askers-")), put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(FILE, { id: "p-1", name: "TEST p-1", purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" });
  const both = [asker("13.2.2", how[0]), asker("13.2.3", how[1])].map((p) => ({ p, rt: ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory)) }));
  const manager = (): unknown => (JSON.parse(readFileSync(join(dir, FILE), "utf8")) as { manager: unknown }).manager;
  const open: RunTrace[] = [];
  for (const { p, rt } of both) open.push(await rt.runPromise(runProgram(p, dir, {})));
  assert.deepEqual(open.map((t) => t.outcome), ["waiting", "waiting"]);
  const say = (n: 0 | 1, t: RunTrace, said: Omit<Said, "by">) => both[n]!.rt.runPromise(runProgram(both[n]!.p, dir, { answer: { run: t.run!, wait: t.waitsOn!, by: "Test Person", ...said } }));
  const [a, b] = order;
  const first = await say(a, open[a]!, { answer: "confirm", fill: { manager: "First Manager" } });
  assert.deepEqual([first.outcome, manager()], ["done", "First Manager"]);
  const second = await say(b, open[b]!, { answer: "confirm", fill: { manager: says } });
  return { manager, second, say: (t: RunTrace, said: Omit<Said, "by">) => say(b, t, said), end: () => Promise.all(both.map((x) => x.rt.dispose())) };
};
const question = (t: RunTrace) => t.lines.findLast((l) => l.wait === t.waitsOn)?.question;

const inOrder = (order: readonly [0 | 1, 0 | 1]): string => order[0] === 0 ? "in the order they were asked" : "the other way round";
const ORDERS = [[0, 1], [1, 0]] as const, unnamed = (r: Rec): boolean => r.value["manager"] === "nobody yet";

for (const [what, how] of [
  ["that each set a state of their own", [{ confirm: { status: "active" }, fill: ["manager"] }, { confirm: { status: "on-hold" }, fill: ["manager"] }]],
  ["that set one state", [{ confirm: { status: "active" }, fill: ["manager"] }, { confirm: { status: "active" }, fill: ["manager"] }]],
  ["that are put only while nobody manages it", [{ confirm: { status: "active" }, fill: ["manager"], only: unnamed }, { confirm: { status: "active" }, fill: ["manager"], only: unnamed }]],
] satisfies readonly (readonly [string, readonly [Asks, Asks]])[]) for (const order of ORDERS) {
  test(`two questions about one field ${what}, answered ${inOrder(order)}: the second is put again by what stands now, and then the person's word counts`, async () => {
    const r = await race(order, how);
    assert.deepEqual([r.second.outcome, r.manager()], ["waiting", "First Manager"], r.second.lines.map((l) => l.note).join("\n"));
    const q = question(r.second);
    assert.ok(q?.kind === "confirm");
    assert.deepEqual([q.records[0]?.value["manager"], /changed after it was asked/.test(q.records[0]?.back ?? "")], ["First Manager", true], "it shows what stands now, and says why it is put again");
    const last = await r.say(r.second, { answer: "confirm", fill: { manager: "Second Manager" } });
    assert.deepEqual([last.outcome, r.manager()], ["done", "Second Manager"]);
    await r.end();
  });
  test(`two questions about one field ${what}, answered ${inOrder(order)}: a no to the second leaves the first answer as it is`, async () => {
    const r = await race(order, how), last = await r.say(r.second, { answer: "reject" });
    assert.deepEqual([last.outcome, r.manager()], ["done", "First Manager"]);
    await r.end();
  });
}

test("two people who say the same are not asked again", async () => {
  const same: Asks = { confirm: { status: "active" }, fill: ["manager"] }, r = await race([0, 1], [same, same], "First Manager");
  assert.deepEqual([r.second.outcome, r.manager()], ["done", "First Manager"]);
  await r.end();
});
