// Running a process again from one of its steps (docs/master/B15-programs/run-again.md). A step here is an activity of
// the program, which is what a program's run says it met. The rerun is a new run: it takes over the steps before the
// named one that the old run met and whose records still pass, and runs the rest. The old run stays as it was.
// What it does is the checked model docs/master/B15-programs/models/rerun/Rerun.tla. The runner is ./run.ts, and who may
// ask is settled in ./start.ts.
//
// It decides nothing about records the old run already made: a create still leaves one that is there as it stands
// (./acts.ts), and a write over what a person approved still waits for their yes. What a rerun
// owes those is agreed in EE-597 and not built, and the place for it is `write` in ./run.ts, where a task's act meets the record that is there.

import { Schema } from "effect";
import { readsOf } from "./facts.ts";
import { type Facts, type Program, type Verdict, writesOfTask } from "./program.ts";

/** What a rerun keeps on its open run: the run and the step it runs again from, who asked, and the steps that run had met. */
export const Rerun = Schema.Struct({ from: Schema.String, step: Schema.String, by: Schema.String, met: Schema.Array(Schema.String) });
export type Rerun = typeof Rerun.Type;

/** What a person asks for: the finished run, the step to run again from, and who they are. */
export type AskRerun = { readonly run: string; readonly step: string; readonly by: string };

/** The place a task writes, without the part that names one record. Pure. */
const placeIn = (at: string): string => at.replace(/\/\[id\]$/, "");

/** For each of these steps, every step it rests on: those its entry names as met, and those that write what it reads, however far back. Pure. */
const restingOn = (p: Program, steps: readonly string[]): ReadonlyMap<string, ReadonlySet<string>> => {
  const makes = new Map(steps.map((s) => [s, new Set(Object.values(p.activities[s]!.tasks).flatMap(writesOfTask).map(placeIn))]));
  const all = new Map(steps.map((s) => {
    const a = p.activities[s]!, reads = [...a.entry.reads, ...Object.values(a.tasks).flatMap(readsOf)].map(placeIn);
    return [s, new Set(steps.filter((x) => x !== s && (a.entry.needs?.includes(x) || reads.some((r) => makes.get(x)!.has(r)))))];
  }));
  for (const via of steps) for (const [, on] of all) if (on.has(via)) for (const x of all.get(via)!) on.add(x);
  return all;
};

/**
 * Which of these steps `step` was worked out from. Two that rest on each other, as the first and the third activity of
 * process 1.1.1 do, keep the order of the program. Pure.
 */
const followsOf = (p: Program, steps: readonly string[]) => {
  const on = restingOn(p, steps);
  return (step: string): readonly string[] => steps.filter((x) => x !== step && on.get(step)!.has(x) && (!on.get(x)!.has(step) || steps.indexOf(x) < steps.indexOf(step)));
};

/** The steps a rerun from `step` may take over: those before it in the order of the program that were worked out neither from it nor from one after it, because all of those run again. Pure. */
export const mayCarry = (p: Program, steps: readonly string[], step: string): readonly string[] => {
  const follows = followsOf(p, steps), at = Math.max(0, steps.indexOf(step)), redone = steps.slice(at);
  return steps.slice(0, at).filter((s) => !follows(s).some((x) => redone.includes(x)));
};

/** What became of one step a rerun might take over: taken over with the verdict on its records now, or why it runs again. */
export type Carry = { readonly step: string; readonly carried: Verdict } | { readonly step: string; readonly again: string };

/**
 * What a rerun takes over, decided once when it starts: the steps it may, that the old run met, whose records pass their
 * exit check as they are now, and that rest on no step which runs again. Pure.
 */
export const carryOver = (p: Program, steps: readonly string[], rerun: Rerun, facts: Facts): readonly Carry[] => {
  const may = mayCarry(p, steps, rerun.step), follows = followsOf(p, steps);
  const own = may.map((step): Carry => {
    if (!rerun.met.includes(step)) return { step, again: "the run before had not finished it" };
    const v = p.activities[step]!.exit.check(facts);
    return v.ok ? { step, carried: v } : { step, again: `its records no longer pass: ${v.why}` };
  });
  const failed = own.flatMap((c) => "again" in c ? [c.step] : []);
  return own.map((c) => {
    const on = "carried" in c ? follows(c.step).filter((x) => failed.includes(x)) : [];
    return on.length ? { step: c.step, again: `it rests on ${on.join(" and ")}, which runs again` } : c;
  });
};
