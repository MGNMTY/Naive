// The suite is packed onto eight shards by the seconds each step took on a runner, four workers a shard.
import { exclusive, planShards, SHARD_SECONDS, stepSeconds, steps } from "../../../test.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed++;
};

const open = steps.filter(([name]) => !exclusive.has(name));
const shards = 8;
const preload = Array.from({ length: shards }, (_, s) => s === 0 ? SHARD_SECONDS.cheapSeconds : 0);
const { assigned, makespan } = planShards(open, shards, preload);
const slowest = Math.max(...makespan);

expect("every step is on one shard", assigned.length === open.length && assigned.every((s) => Number.isInteger(s) && s >= 0 && s < shards));
expect("the function-module check is three parts", open.filter((step) => step[2][0]?.endsWith("check-functions-test.ts")).length === 3);
expect("no step is planned over 12 minutes", open.every((step) => stepSeconds(step) <= 12 * 60), open.filter((step) => stepSeconds(step) > 12 * 60).map((step) => `${step[0]} ${(stepSeconds(step) / 60).toFixed(1)}m`).join("; "));
expect("the planned slowest shard is under 18 minutes, leaving room for npm ci", slowest <= 18 * 60, `${(slowest / 60).toFixed(1)} min`);

// The canary fills a whole runner, so the planner has to know its time: counted as a short step, it lands beside a full shard (EE-371).
for (const canary of ["the build kit's canary: every case", "the branch's own canary"]) {
  const known = Object.entries(SHARD_SECONDS.steps).filter(([name]) => name.startsWith(canary)).map(([, seconds]) => seconds);
  expect(`the planner holds a measured time for ${canary}`, known.length === 1 && (known[0] ?? 0) > SHARD_SECONDS.defaultSeconds, `${known.length} times recorded`);
}

// A step with no recorded time counts as 15 seconds, and most take one or two. Enough of them fill the plan while the machines have time left.
const unmeasured = open.filter((step) => SHARD_SECONDS.steps[step[0]] === undefined && !step[2].includes("--part"));
expect("at most one step in ten has no recorded time", unmeasured.length * 10 <= open.length, `${unmeasured.length} of ${open.length}. Add their times from the pass lines of a run on main`);

// Steps that joined the suite after the last measuring, and were timed on main's run 52144786093. One in ten is the limit, so
// a queue of pull requests that each add a step or two reaches it unless the times on main are kept up.
for (const step of ["the state of every requirement (EE-558)", "request ids:", "request names:"]) {
  const known = Object.keys(SHARD_SECONDS.steps).filter((name) => name.startsWith(step));
  expect(`the planner holds a measured time for the step ${step.replace(/:$/, "")}`, known.length === 1, `${known.length} times recorded`);
}

// The same for three steps that joined the suite later. How good a time is, no case here says.
for (const step of ["program run cost:", "never overpaid:", "before a push: a commit goes up"]) {
  const known = Object.keys(SHARD_SECONDS.steps).filter((name) => name.startsWith(step));
  expect(`the planner holds one time for the step ${step.replace(/:$/, "")}`, known.length === 1, `${known.length} times recorded`);
}

for (const [shard, seconds] of makespan.entries()) console.log(`shard ${shard + 1}  ${(seconds / 60).toFixed(1)} min`);

if (failed) { console.log(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
