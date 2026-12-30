// What the programs of customer service write their tasks with. An activity that asks for a record another function owns,
// opens a decision for a person, or keeps a reading does it the same way each time, so the way is written once: a create
// task files what is due, a modify task corrects what nobody has answered, and a person is asked to take back what its
// input no longer supports. Each activity says only what is due. The rules of the store are the engine's (engine/program/acts.ts).

import { create, filesOf, modify, modifyRaised, own, placeOf, type ModifyAct, type OwnRecords, type TypedHandle } from "../../engine/program/acts.ts";
import { task, type Check, type ComputeTask, type Facts, type PersonTask, type Rec, type Task } from "../../engine/program/program.ts";
import { requestIdFor, type About } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { MetricReading } from "../../records/types/metric-reading.record.ts";
import { Request } from "../../records/types/request.record.ts";

/** Every record of a type the facts hold, typed by its schema. A record file that names no id is read by its file's name. */
export const held = <T>(f: Facts, type: TypedHandle<T>): readonly (T & { readonly id: string })[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...r.value, id: r.id }) as T & { readonly id: string });
/** A record as a task answers it, a field that is undefined left out. */
export const record = (value: { readonly id: string } & Readonly<Record<string, unknown>>): Rec => ({ id: value.id, value: Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) });

/** The path a decision cites a record by, such as `support/cases/c-1.json`. */
export const pathOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);
/** How the id of a decision on a warranty claim begins. 6.3 decides the claims and 6.5 counts them. */
export const CLAIM_DECISION = "warranty-claim-";

/** What an activity finds due, from the records it reads. Answers nothing while an input is missing or not good enough. */
export type Due = (_f: Facts) => readonly Rec[];
type Tasks = Readonly<Record<string, Task>>;
type Asked = {
  readonly title: string; readonly reads: readonly RecordHandle[]; readonly mayRead?: readonly (RecordHandle | OwnRecords)[]; readonly due: Due;
  /** The number of the first of its tasks in the activity, 1 when left out. */
  readonly first?: number;
};
type Withdrawn = {
  /** Whether nothing the record rests on is there any more, so that a person is asked to withdraw it. Left out, it stands. */
  readonly gone?: (_r: Rec, _f: Facts) => boolean;
};

const there = (f: Facts, type: RecordHandle, id: string): Rec | undefined => (f.records.get(placeOf(type)) ?? []).find((r) => r.id === id);
/** The due records nobody has answered yet, for the task that corrects them. */
const unanswered = (type: RecordHandle, state: string, due: Due): Due => (f) => due(f).filter((r) => there(f, type, r.id)?.value["status"] === state);
/** The type of what a task may read, for a person's task, which is shown every record of it. */
const typeRead = (r: RecordHandle | OwnRecords): RecordHandle => ("own" in r ? r.own : r);
const ids = (activity: string, first = 1) => (n: number): string => `${activity}.N${first + n}`;

/**
 * The request an activity raises, named after the record it wants and the record it is about, never after who asks (B8,
 * section 4.3), so two activities that want the same thing raise one. The basis is that record first, then `more`, each
 * other record it was raised from, as type/id. `due` is the day it falls due, given for what falls due again (EE-600).
 */
export const request = (f: Facts, activity: string, wants: RecordHandle, subject: About, more: readonly string[], about: string, due?: string): Rec => {
  const id = requestIdFor(wants, subject, due), raised = there(f, Request, id)?.value["raised"] ?? f.today;
  return record({ id, wants: wants.id, about, from: activity, basis: [`${subject.type.id}/${subject.id}`, ...more], raised, status: "requested" });
};
/** Whether an activity raised a request itself. The runner asks for a record that is missing in the activity's name too, as `wants-<type>`, and that one is not the activity's to take back. */
export const raisedBy = (r: Rec, activity: string): boolean => r.value["from"] === activity && r.id !== `wants-${String(r.value["wants"])}`;
/** The tasks that raise what is due, correct a request this process raised and nobody answered, and ask for one to be withdrawn. */
export const raises = (activity: string, { title, reads, mayRead, due, first, gone }: Asked & Withdrawn): Tasks => {
  const id = ids(activity, first), inputs = { reads, ...(mayRead ? { mayRead } : {}) };
  const mine: Due = (f) => unanswered(Request, "requested", due)(f).filter((r) => there(f, Request, r.id)?.value["from"] === activity);
  return {
    [id(0)]: task.code.compute({ title, act: create(Request), ...inputs, compute: due }),
    [id(1)]: task.code.compute({ title: `${title}, corrected`, act: modifyRaised(Request, ["about", "basis"]), reads, mayRead: [...mayRead ?? [], Request], compute: mine }),
    ...(gone ? { [id(2)]: takesBack(Request, modifyRaised(Request, ["status"]), activity, "requested", { title: `${title}, withdrawn`, mayRead: [...reads, ...(mayRead ?? []).map(typeRead)], gone: (r, f) => raisedBy(r, activity) && gone(r, f) }) } : {}),
  };
};
/**
 * The tasks that open the decisions that are due, correct one that is still open, and ask for one to be withdrawn. `named` is
 * how the ids of its decisions begin, so no two processes ever write the same decision.
 */
export const opens = (activity: string, { named, title, reads, mayRead, due, first, gone }: Asked & Withdrawn & { readonly named: string }): Tasks => {
  const id = ids(activity, first), names = { ids: [named] } as const, inputs = { reads, ...(mayRead ? { mayRead } : {}) };
  return {
    [id(0)]: task.code.compute({ title, act: create(DecisionRecord, "id", names), ...inputs, compute: due }),
    [id(1)]: task.code.compute({ title: `${title}, corrected`, act: modify(DecisionRecord, ["question", "options", "reasons"], names), reads, mayRead: [...mayRead ?? [], own(DecisionRecord, names.ids)], compute: unanswered(DecisionRecord, "open", due) }),
    ...(gone ? { [id(2)]: takesBack(DecisionRecord, modify(DecisionRecord, ["status"], names), activity, "open", { title: `${title}, withdrawn`, mayRead: [...reads, ...(mayRead ?? []).map(typeRead)], gone }) } : {}),
  };
};
/**
 * The task that keeps the readings of one measure that are due. A reading is appended, so a corrected figure needs an id of
 * its own: the measure's id begins it, and the task reads back the readings named so, to go on from the last one.
 */
export const keeps = (activity: string, { measure, title, reads, mayRead = [], due, first }: Asked & { readonly measure: string }): Readonly<Record<string, ComputeTask>> => {
  const named = [`${measure}-`] as const;
  return { [ids(activity, first)(0)]: task.code.compute({ title, act: create(MetricReading, "id", { ids: named }), reads, mayRead: [...mayRead, own(MetricReading, named)], compute: due }) };
};

const takesBack = (type: RecordHandle, act: ModifyAct, activity: string, state: string, o: { readonly title: string; readonly mayRead: readonly RecordHandle[]; readonly gone: (_r: Rec, _f: Facts) => boolean }): PersonTask =>
  task.person({
    title: o.title, act, reads: [type], mayRead: o.mayRead,
    asks: { id: `${activity}-withdraw`, text: "What this rests on is no longer there. Do you want to withdraw it?" },
    confirm: { status: "withdrawn" }, only: (r, f) => r.value["status"] === state && o.gone(r, f),
  });

/** The activity is done when each record that is due stands, whoever has answered it since. While nothing is due it says why. */
export const standing = (says: string, type: RecordHandle, reads: readonly RecordHandle[], due: Due, why: string): Check => ({
  says, reads: [...reads, type].map(placeOf),
  check: (f) => {
    const rows = due(f), left = rows.filter((r) => !there(f, type, r.id)).map((r) => r.id);
    if (!rows.length) return { ok: false, why };
    return left.length ? { ok: false, why: `${left.join(", ")} is not written` } : { ok: true, why: `${rows.map((r) => r.id).join(", ")} stands` };
  },
});
