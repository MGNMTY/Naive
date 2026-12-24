// Which work a run owes, in a program that runs once for each record of a type (docs/master/B15-programs/one-run-per-subject.md).
// The activities that create the type are the intake. Nobody declares them, because the acts already say so. APQC often
// puts drafting a record and accepting it in one activity, so an activity may also be split between the intake and the
// record's own run (models/split-intake/SplitIntake.tla). Pure, and it imports only types, so the facts (./facts.ts) load
// nothing more by reading it.

import type { Activity, ProgramDef, Task } from "./program.ts";

/**
 * What one run owes of one activity: the tasks, and whether this run finishes the activity. The run that does holds it to
 * its exit check and counts it as met. The other hands it on, and is held to its own tasks' checks.
 */
export type Part = { readonly id: string; readonly tasks: readonly string[]; readonly finishes: boolean };

const creates = (p: ProgramDef, t: Task): boolean => "act" in t && t.act?.act === "create" && t.act.record.id === p.subject?.id;
/** Whether a task has a step a person performs: a person task, or a send, which waits for a yes. */
const asks = (t: Task): boolean => t.kind === "person" || t.kind === "send";

/** One activity as the intake and as a subject's run owe it, each null when that run owes none of it. Pure. */
const divide = (p: ProgramDef, id: string, a: Activity): { readonly intake: Part | null; readonly subject: Part | null } => {
  const tasks = Object.entries(a.tasks), ids = Object.keys(a.tasks), whole: Part = { id, tasks: ids, finishes: true };
  if (p.subject === undefined) return { intake: whole, subject: whole };
  const cut = tasks.findLastIndex(([, t]) => creates(p, t)) + 1;
  if (cut === 0) return { intake: null, subject: whole };
  // With nobody to wait for after the last create, the intake closes at once with the whole activity.
  const waits = tasks.slice(cut).some(([, t]) => asks(t)) && !tasks.slice(0, cut).some(([, t]) => asks(t));
  return waits ? { intake: { id, tasks: ids.slice(0, cut), finishes: false }, subject: { id, tasks: ids.slice(cut), finishes: true } } : { intake: whole, subject: null };
};

/**
 * What one run owes, in the order of the program. In a program with a subject the run for no subject is the intake: the
 * activities that create the subject. A subject's run owes all the others. An activity in which a person is asked after
 * the last task that creates the subject is split there: the intake runs it up to that task, and each subject's own run
 * does the rest and finishes it. In any other program every run owes everything. Pure.
 */
export const partsOf = (p: ProgramDef, run: "intake" | "subject"): readonly Part[] =>
  Object.entries(p.activities).flatMap(([id, a]) => divide(p, id, a)[run] ?? []);

/** Whether one run has a task that asks a model to write or judge something. Pure. */
export const asksModel = (p: ProgramDef, run: "intake" | "subject"): boolean =>
  partsOf(p, run).some(({ id, tasks }) => tasks.some((t) => ["generate", "judge"].includes(p.activities[id]!.tasks[t]!.kind)));

/** Whether a run whose question at `task` got a yes may still ask a model: a later task of that activity, or a later activity. Pure. */
export const asksModelAfter = (p: ProgramDef, run: "intake" | "subject", task: string): boolean => {
  const parts = partsOf(p, run), at = parts.findIndex((x) => x.tasks.includes(task));
  return at < 0 || parts.slice(at).some(({ id, tasks }, n) => tasks.slice(n === 0 ? tasks.indexOf(task) + 1 : 0).some((t) => ["generate", "judge"].includes(p.activities[id]!.tasks[t]!.kind)));
};

/** The activities one run has a part in. Pure. */
export const activitiesOf = (p: ProgramDef, run: "intake" | "subject"): readonly string[] => partsOf(p, run).map((x) => x.id);
