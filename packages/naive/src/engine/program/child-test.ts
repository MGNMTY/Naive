// What a step that runs another process has to do (./child.ts). Every case but the first fails today, because nothing of it is
// built: they are the specification, and wait for Torian. Each names the rule of
// docs/master/B15-programs/models/child-run/ChildRun.tla it holds.
//   node packages/naive/src/engine/program/child-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { useRouter } from "../../core/effect/router-port.ts";
import { Request } from "../../records/types/request.record.ts";
import { childRunId } from "../run-proof.ts";
import { create, modify, placeOf } from "./acts.ts";
import { endChildren, parentsToWake, runChild, type Parent } from "./child.ts";
import { folderKeeper } from "./folder-keeper.ts";
import { activity, every, has, process, task } from "./program.ts";
import { programLayer, runName, runProgram, type WaitAnswer } from "./run.ts";

const REQUESTS = placeOf(Request), PARENT: Parent = { run: "parent-1", step: "4.1.1.2" };
/** The process a step runs: it asks a person once, and is done when they agree. Every name in it is made up. */
const paying = process({ id: "9.6.1", level: 3 }, {
  maxTries: 1,
  activities: {
    "9.6.1.1": activity({ title: "Agree to pay", entry: has(REQUESTS), exit: every(REQUESTS, "is agreed", (r) => (r.value["status"] === "approved" ? null : "is not agreed")), tasks: {
      "9.6.1.1.N1": task.code.compute({ title: "Raise it", act: create(Request), reads: [Request], compute: () => [] }),
      "9.6.1.1.N2": task.person({ title: "Say yes", act: modify(Request, ["status"]), reads: [Request], asks: { id: "pay", text: "Pay this?" }, confirm: { status: "approved" } }),
    } }),
  },
});
const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-child-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity" });
  put(`${REQUESTS}/pay-1.json`, { id: "pay-1", wants: "money", about: "TEST ONLY", from: "4.1.1", status: "requested" });
  useRouter((a) => Effect.sync(() => { put(`${a.route}.json`, a.input); return { ok: true }; }));
  const rt = ManagedRuntime.make(programLayer(paying, dir, {}, layerMemory));
  const child = (step = PARENT.step) => rt.runPromise(runChild(paying, dir, { ...PARENT, step }));
  /** Answers what the child asks, as a person does who never heard of its parent. */
  const say = async (answer: "confirm" | "end"): Promise<void> => {
    const [open] = await rt.runPromise(folderKeeper(dir).runs.list());
    assert.ok(open?.waits, "the child asks a person");
    const { id: run, waits: { wait } } = open;
    await rt.runPromise(runProgram(paying, dir, { answer: (answer === "end" ? { run, wait, answer } : { run, wait, answer, by: "test-person" }) satisfies WaitAnswer }));
  };
  return { rt, dir, child, say };
};
const on = async (work: (_b: ReturnType<typeof business>) => Promise<void>): Promise<void> => { const b = business(); try { await work(b); } finally { await b.rt.dispose(); } };

test("the process a step would run works on its own, so what fails below is the child and not the process", () => on(async ({ rt, dir, say }) => {
  assert.equal((await rt.runPromise(runProgram(paying, dir))).outcome, "waiting");
  await say("confirm");
  assert.equal(await rt.runPromise(folderKeeper(dir).runs.standing(runName(paying, ""))), null);
}));

test("a step starts one child, however often it is picked up, and its id follows from the parent's run and the step (OneChildPerStep, cr-nokey)", () => on(async ({ child, rt, dir }) => {
  const first = await child(), second = await child();
  assert.deepEqual([first.run, first.at], [childRunId(PARENT.run, PARENT.step), "asks"]);
  assert.equal(second.run, first.run);
  assert.equal((await rt.runPromise(folderKeeper(dir).runs.list())).length, 1);
}));

test("two programs that pick the same step up at once start one child (OneChildPerStep)", () => on(async ({ child, rt, dir }) => {
  await Promise.allSettled([child(), child(), child()]);
  assert.equal((await rt.runPromise(folderKeeper(dir).runs.list())).length, 1);
}));

test("a child that finished lets its parent go on, and one a person ended does not (FinishedMeansChildFinished, cr-hopes)", async () => {
  await on(async ({ child, say }) => { await child(); await say("confirm"); assert.equal((await child()).at, "finished"); });
  await on(async ({ child, say }) => { await child(); await say("end"); assert.equal((await child()).at, "ended"); });
});

test("a child's line in the run log names its parent and the step (NamesItsParent, cr-nameless)", () => on(async ({ child, say, dir }) => {
  await child(); await say("confirm"); await child();
  const line = JSON.parse(readFileSync(join(dir, ".naive/workflow-runs.jsonl"), "utf8").trim().split("\n").at(-1)!) as { readonly parent?: unknown };
  assert.deepEqual(line.parent, PARENT);
}));

test("when a child that asked a person is over, its parent is named to be woken (ComesBack, cr-asleep)", () => on(async ({ child, say, rt, dir }) => {
  await child();
  assert.deepEqual(await rt.runPromise(parentsToWake(dir)), [], "nobody is woken while the child still asks");
  await say("confirm");
  assert.deepEqual(await rt.runPromise(parentsToWake(dir)), [PARENT]);
}));

test("a parent that ends takes its children with it, and what they asked is asked of nobody (NoOrphan, cr-orphan)", () => on(async ({ child, rt, dir }) => {
  const { run } = await child();
  assert.deepEqual(await rt.runPromise(endChildren(dir, PARENT.run)), [run]);
  assert.deepEqual(await rt.runPromise(folderKeeper(dir).runs.list()), []);
}));
