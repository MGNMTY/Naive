// A step that fills a whole machine gets one to itself, and the rest is planned onto the four workers a runner has.
// Every round of the merge queue waits for its slowest shard. On December 28 that was the shard of the build kit's canary:
// 14 to 21 minutes for the canary beside other steps, where it takes 8 or 9 alone, while the other shards had finished in 7 to 15.
import assert from "node:assert/strict";
import { test } from "node:test";
import { exclusive, planShards, rounds, shardsFor, stepSeconds, steps, wide, WORKERS_PER_SHARD, type Step } from "../../../test.ts";

const KIT = steps.find(([name]) => name.startsWith("the build kit's canary: every case"));
const BRANCH: Step = [[...wide].find((name) => name.startsWith("the branch's own canary")) ?? "", "node", ["packages/daedalus/src/testing/cli.ts", "canary"]];
const short = (n: number): Step[] => Array.from({ length: n }, (_, i): Step => [`short ${i}`, "node", [`short-${i}.ts`]]);

test("both canaries are named as steps that fill a machine", () => {
  assert.ok(KIT);
  assert.ok(wide.has(KIT[0]));
  assert.notEqual(BRANCH[0], "");
});

test("the plan counts the four workers a runner has", () => assert.equal(WORKERS_PER_SHARD, 4));

test("a step that fills a machine counts on every worker, so short steps go elsewhere", () => {
  assert.ok(KIT);
  const list = [KIT, ...short(40)];
  const { assigned, makespan } = planShards(list, 2);
  assert.equal(assigned.slice(1).filter((s) => s === assigned[0]).length, 0);
  assert.equal(Math.max(...makespan), stepSeconds(KIT));
});

test("the two canaries never share a machine", () => {
  const open = [...steps.filter(([name]) => !exclusive.has(name) && name !== BRANCH[0]), BRANCH];
  const { assigned } = planShards(open, 8);
  assert.notEqual(assigned[open.findIndex((step) => step === KIT)], assigned[open.length - 1]);
});

test("on a change to the kit, no shard is planned over 12 minutes, and the slowest is within two minutes of the middle one", () => {
  const open = [...steps.filter(([name]) => !exclusive.has(name) && name !== BRANCH[0]), BRANCH];
  const { makespan } = planShards(open, 8);
  const sorted = [...makespan].sort((a, b) => a - b);
  assert.ok((sorted[7] ?? Infinity) <= 12 * 60, sorted.map((s) => (s / 60).toFixed(1)).join(" "));
  assert.ok((sorted[7] ?? Infinity) - (sorted[4] ?? 0) <= 120, sorted.map((s) => (s / 60).toFixed(1)).join(" "));
});

test("a step that fills a machine runs with nothing beside it, and no step is lost or run twice", () => {
  assert.ok(KIT);
  const list = [...short(3), KIT, ...short(5).slice(3), BRANCH];
  const planned = rounds(list, 4);
  for (const round of planned) if (round.steps.some(([name]) => wide.has(name))) assert.equal(round.workers, 1);
  assert.deepEqual(planned.flatMap((round) => round.steps.map(([name]) => name)).sort(), list.map(([name]) => name).sort());
  assert.ok(planned.some((round) => round.workers === 4 && round.steps.length === 5));
});

test("the whole suite still runs on eight shards, and a single short step on one", () => {
  assert.equal(shardsFor(steps), 8);
  assert.equal(shardsFor(short(1)), 1);
});
