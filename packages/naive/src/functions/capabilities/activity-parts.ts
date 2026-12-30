// The parts this function's activities are made of: how a request is named and raised, and the check that what an activity
// leaves is there. Each program beside its process puts them together; what each activity must do is in its writes.ts.

import { create, placeOf } from "../../engine/program/acts.ts";
import { leaving, type Leaves } from "../../engine/program/ask-first.ts";
import { task, type Check, type ComputeTask, type Facts, type GenerateTask, type PersonTask, type Prompt, type Rec, type Verdict } from "../../engine/program/program.ts";
import { requestIdFor, type About } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";

/**
 * What a request is about, for requestIdFor: the wanted record under the name this want gives it. Nobody who asks is named,
 * so two activities that want the same thing raise one request, and the record that comes under that name answers it
 * (EE-609). `of` is the id of the record the want rests on, for an activity that asks once for each.
 */
export const called = (wants: RecordHandle, subject: string, of?: string): About => ({ type: wants, id: of === undefined ? subject : `${subject}-${of}` });

/** The records of a type as a run reads them. Pure. */
export const all = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
/** Each record as a request's basis names it. Pure. */
export const basisOf = (type: RecordHandle, records: readonly Rec[]): readonly string[] => records.map((r) => `${type.id}/${r.id}`);
/** How the id of the content project begins, which 13.6.1.1 proposes. 13.9.3.1 leaves such a project alone. */
export const CONTENT_WORK = "content-work-";
/** The day that many years before another. Pure. */
export const yearsBefore = (day: string, years: number): string => `${Number(day.slice(0, 4)) - years}${day.slice(4)}`;

/**
 * Which records a person is asked about: this activity's own, by how their ids begin, while a field only they can say is
 * missing. Without it a task that creates a type also asks about every record of that type the business holds.
 */
export const stillToSay = (ids: readonly string[], fields: readonly string[]) => (r: Rec): boolean => ids.some((id) => r.id.startsWith(id)) && fields.some((k) => r.value[k] === undefined);

/** One request to raise: what the worker is shown to write it from, and the records it rests on. */
type Raise = { readonly of?: string; readonly inputs: Readonly<Record<string, unknown>>; readonly basis: readonly string[] };
type Asking = {
  readonly title: string;
  /** The element that asks. */
  readonly from: string;
  readonly wants: RecordHandle;
  readonly subject: string;
  /** What the task cannot do without, and what it reads when it is there. */
  readonly reads: readonly RecordHandle[];
  readonly mayRead?: readonly RecordHandle[];
};
const settled = (a: Asking, basis: readonly string[]) => ({ wants: a.wants.id, from: a.from, basis, status: "requested" });

/** Asks the function that owns a record type for one. A worker writes what it is about, and code settles the rest. Nothing is asked when `due` gives nothing. */
export const request = ({ prompt, due, ...a }: Asking & { readonly prompt: Prompt; readonly due: (_f: Facts) => readonly Raise[] }): GenerateTask => task.worker.generate({
  title: a.title, act: create(Request, "id", { ids: [requestIdFor(a.wants, called(a.wants, a.subject))] }), reads: a.reads, mayRead: a.mayRead ?? [], prompt, fills: ["id", "about"],
  each: (f) => due(f).map((r) => { const id = requestIdFor(a.wants, called(a.wants, a.subject, r.of)); return { about: id, inputs: r.inputs, fixed: { id, ...settled(a, r.basis) } }; }),
});
/** The same, when only a person can say what is wanted. Nothing is written until they do, and a no leaves nothing. */
export const requestInTheirWords = ({ question, due, ...a }: Asking & { readonly question: Prompt; readonly due: (_f: Facts) => readonly Omit<Raise, "inputs">[] }): readonly [ComputeTask & Leaves, PersonTask] => [
  leaving(task.code.compute({
    title: a.title, act: create(Request, "id", { ids: [requestIdFor(a.wants, called(a.wants, a.subject))] }), reads: a.reads, mayRead: a.mayRead ?? [],
    compute: (f) => due(f).map((r) => { const id = requestIdFor(a.wants, called(a.wants, a.subject, r.of)); return { id, value: { id, ...settled(a, r.basis) } }; }),
  }), ["about"]),
  task.person({ title: question.text, act: create(Request, "id", { ids: [requestIdFor(a.wants, called(a.wants, a.subject))] }), reads: a.reads, mayRead: a.mayRead ?? [], asks: question, only: requestsFor(a.wants, a.subject), fill: ["about"], confirm: {} }),
];

/** One kind of record an activity leaves. */
type Left = {
  readonly record: RecordHandle;
  /** Which records of the type are this activity's. All of them when unset. */
  readonly which?: (_r: Rec, _f: Facts) => boolean;
  /** The fields each must hold. */
  readonly fields: readonly string[];
  /** Said for a record that is not due every time, as what is missing when there is none. The activity is then met without it. */
  readonly unless?: string;
  /** What is wrong with one that has every field, or null. */
  readonly wrong?: (_r: Rec, _f: Facts) => string | null;
};
/** Which requests are for this type and subject. Pure. */
export const requestsFor = (wants: RecordHandle, subject: string) => (r: Rec): boolean => { const id = requestIdFor(wants, called(wants, subject)); return r.id === id || r.id.startsWith(`${id}-`); };
/** The fields a request holds once it is raised. */
export const RAISED = ["id", "wants", "about", "from", "basis", "status"] as const;
/** The check that everything an activity leaves is there and whole. `without` names the inputs it can do without: met with none of one, it is met on a weaker footing. */
export const leftBehind = (says: string, leaves: readonly [Left, ...Left[]], without: readonly RecordHandle[] = []): Check => ({
  says,
  reads: [...new Set([...leaves.map((l) => l.record), ...without].map(placeOf))],
  check: (f): Verdict => {
    for (const l of leaves) {
      const nameless = l.fields.includes("id") ? all(f, l.record).find((r) => r.value["id"] === undefined) : undefined;
      if (nameless) return { ok: false, why: `${l.record.id} ${nameless.id}: has no id` };
      const found = all(f, l.record).filter((r) => l.which?.(r, f) ?? true);
      if (!found.length && l.unless === undefined) return { ok: false, why: `no ${l.record.id} was written` };
      for (const r of found) {
        const lacks = l.fields.filter((k) => r.value[k] === undefined), wrong = lacks.length ? `has no ${lacks.join(", ")}` : l.wrong?.(r, f) ?? null;
        if (wrong !== null) return { ok: false, why: `${l.record.id} ${r.id}: ${wrong}` };
      }
    }
    const gone = without.filter((t) => !all(f, t).length);
    return { ok: true, why: says, ...(gone.length ? { lowers: `done with no ${gone.map((t) => t.id).join(" and no ")}` } : {}) };
  },
});
