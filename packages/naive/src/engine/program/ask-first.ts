// A record that only a person can complete, asked for before it exists (EE-582,
// docs/master/B15-programs/asking-before-a-record-exists.md). A step says which fields it leaves, the run keeps the rest,
// and the person task after it asks for them. Their yes writes the whole record, as them. Until then it is written nowhere.
// The model is docs/master/B15-programs/models/ask-first/AskFirst.tla. The runner that keeps and asks is ./run.ts; this
// file holds the parts of it that are pure.

import { validateDraft } from "../../records/validate.ts";
import type { Activity, ComputeTask, GenerateTask, PersonTask, Rec, Task } from "./program.ts";

/**
 * The fields of a new record that code and the model may not fill, because only a person can say them. The task then
 * writes nothing: the run keeps what it worked out, and the person task after it in the same activity, whose act creates
 * the same record type, asks for the rest. With no field named, the record is complete and still waits for a yes.
 */
export type Leaves = { readonly leaves: readonly string[] };
/** A task that makes a new record and leaves these fields to a person. */
export const leaving = <T extends ComputeTask | GenerateTask>(t: T, leaves: Leaves["leaves"]): T & Leaves => ({ ...t, leaves });
/** The fields a task leaves to a person, or null when it writes its records itself. Pure. */
export const leavesOf = (t: Task): readonly string[] | null => ("leaves" in t && Array.isArray(t.leaves) ? t.leaves : null);

/** A record worked out and not written: it is in the run, and no guard, check, task or other run sees it. */
export type Proposal = {
  readonly activity: string;
  /** The task that worked it out, which works it out again when something it rests on changed. */
  readonly task: string;
  readonly place: string;
  readonly id: string;
  readonly value: Rec["value"];
  /** The fields still to say. */
  readonly leaves: readonly string[];
  /** The versions it was worked out from, as `route@version`. When one moves, it is worked out again before a yes counts. */
  readonly basedOn: readonly string[];
};

const makes = (t: Task): string | null => ("act" in t && t.act?.act === "create" ? t.act.record.id : null);

/** The person task that asks for what a task leaves: the first one after it in its activity that creates the same record type. Null when there is none. Pure. */
export const completerOf = (a: Activity, task: string): { readonly id: string; readonly task: PersonTask } | null => {
  const tasks = Object.entries(a.tasks), at = tasks.findIndex(([id]) => id === task), type = at < 0 ? null : makes(tasks[at]![1]);
  for (const [id, t] of type === null ? [] : tasks.slice(at + 1)) if (t.kind === "person" && makes(t) === type) return { id, task: t };
  return null;
};
/** Whether a person task only completes what another task of its activity works out, so it makes no record by itself. Pure. */
export const completes = (a: Activity, task: string): boolean =>
  Object.entries(a.tasks).some(([id, t]) => leavesOf(t) !== null && completerOf(a, id)?.id === task);

/** A value without the fields that are left to a person, whoever put something there. Pure. */
export const without = (value: Rec["value"], leaves: readonly string[]): Rec["value"] => Object.fromEntries(Object.entries(value).filter(([k]) => !leaves.includes(k)));

/** What is wrong with a record a person still has to complete, but for the fields they are to say. Null when nothing is. */
export const faultOf = (schema: string, value: unknown, leaves: readonly string[]): string | null => {
  const r = validateDraft(schema, value), short = r.to_fill.filter((at) => !leaves.includes(at.split("/")[0]!));
  return r.status !== 0 ? (r.stdout || r.stderr).trim().split("\n")[0]! : short.length ? `it has no ${short.join(" and no ")}` : null;
};

/** Whether what a record was worked out from still stands. Pure. */
export const restsOnWhatStands = (p: Proposal, now: readonly string[]): boolean => JSON.stringify([...p.basedOn].toSorted()) === JSON.stringify([...now].toSorted());
