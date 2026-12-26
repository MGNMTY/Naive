// A question a person answers, opened and kept up to date by an activity of 9.2 (B15). Code writes the question, its
// choices and its day, and a model writes only the reasons. While the question is open and the records behind it change,
// it is brought up to date. Once a person has answered, it is never touched again.
//
// A model words the same facts differently each time, so new words are no reason to ask it again. What the reasons have to
// say decides that: the names, amounts and days they rest on, worked out by code. An answer that leaves one of them out
// goes back to the model, and an open question whose reasons lack one is brought up to date.

import { create, modify } from "../../../engine/program/acts.ts";
import { task, type Brief, type Facts, type GenerateTask, type Prompt, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { one, says, type Entry } from "./business.ts";

/** What code settles of a question. */
type Settled = Pick<DecisionRecord, "question" | "options"> & Partial<Pick<DecisionRecord, "due" | "decides" | "candidates">>;
/** One question to have open: what code settles of it, what the reasons must say, and all the model is shown. */
export interface Question { readonly id: string; readonly settled: Settled; readonly mustSay: readonly string[]; readonly shown: Readonly<Record<string, unknown>> }
/** The questions an activity keeps, and how their ids begin. */
export interface Asking {
  readonly questions: (_f: Facts) => readonly Question[];
  readonly ids: string;
  readonly reads: readonly RecordHandle[];
  readonly mayRead: readonly RecordHandle[];
  readonly prompt: Prompt;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const claims = (d: Pick<DecisionRecord, "reasons">): string => (d.reasons ?? []).map((r) => r.claim).join("\n");
/** What the reasons have to say and do not. */
const unsaid = (q: Pick<Question, "mustSay">, said: string): readonly string[] => q.mustSay.filter((w) => !says(said, w));
/** Whether a person can still answer it, so that it may be brought up to date. */
export const isOpen = (d: Entry<DecisionRecord> | undefined): d is Entry<DecisionRecord> => d?.value.status === "open";
const isStale = (q: Question, d: DecisionRecord): boolean =>
  !same({ ...d, ...q.settled }, d) || unsaid(q, claims(d)).length > 0;

const opened = (q: Question): DecisionRecord => ({ id: q.id, ...q.settled, status: "open", provenance: { drafted_by: { kind: "agent" } } });
/** The question as it stands, for a model that writes its reasons again. */
const withoutReasons = ({ reasons: _reasons, ...rest }: DecisionRecord): Omit<DecisionRecord, "reasons"> => rest;
const refuse = (questions: (_f: Facts) => readonly Heard[]) => (draft: Rec, f: Facts): string | null => {
  const q = questions(f).find((x) => x.id === draft.id), left = q ? unsaid(q, JSON.stringify(draft.value["reasons"] ?? [])) : [];
  return left.length ? `the reasons do not say ${left.join(", ")}` : null;
};

/** The task that opens each question nobody has opened yet. */
export const openTask = (a: Asking, title: string): GenerateTask => task.worker.generate({
  title, act: create(DecisionRecord, "id", { ids: [a.ids] }), reads: a.reads, mayRead: [...a.mayRead, DecisionRecord], fills: ["id", "reasons"], prompt: a.prompt,
  each: (f): readonly Brief[] => a.questions(f).filter((q) => !one(f, DecisionRecord, q.id)).map((q) => ({ about: q.id, inputs: q.shown, fixed: { ...opened(q) } })),
  refuse: refuse(a.questions),
});
/** The task that brings each open question whose records changed up to date. */
export const renewTask = (a: Asking, title: string): GenerateTask => task.worker.generate({
  title, act: modify(DecisionRecord, ["question", "options", "due", "decides", "candidates", "reasons"], { ids: [a.ids] }), reads: a.reads, mayRead: [...a.mayRead, DecisionRecord], fills: ["id", "reasons"], prompt: a.prompt,
  each: (f): readonly Brief[] => a.questions(f).flatMap((q) => { const d = one(f, DecisionRecord, q.id); return isOpen(d) && isStale(q, d.value) ? [{ about: q.id, inputs: q.shown, fixed: { ...withoutReasons(d.value), ...q.settled } }] : []; }),
  refuse: refuse(a.questions),
});
/** What is still to do about the questions: one not opened, or one that is open and out of date. */
export const unasked = (a: Asking, f: Facts): readonly string[] => a.questions(f).flatMap((q) => {
  const d = one(f, DecisionRecord, q.id);
  return !d ? [`the question ${q.id} is not open yet`] : isOpen(d) && isStale(q, d.value) ? [`the question ${q.id} is out of date`] : [];
});

/** An open question whose reasons should rest on something more, such as what was said in a meeting. Nothing else of it changes. */
export type Heard = Pick<Question, "id" | "mustSay" | "shown">;
/** The open questions a meeting had something to say about, and how the ids of the ones it may touch begin. */
export interface Hearing { readonly heard: (_f: Facts) => readonly Heard[]; readonly ids: readonly [string, ...string[]]; readonly reads: readonly RecordHandle[]; readonly mayRead: readonly RecordHandle[]; readonly prompt: Prompt }
const unheardOf = (h: Hearing, f: Facts): readonly { readonly q: Heard; readonly d: Entry<DecisionRecord> }[] =>
  h.heard(f).flatMap((q) => { const d = one(f, DecisionRecord, q.id); return isOpen(d) && unsaid(q, claims(d.value)).length ? [{ q, d }] : []; });
/** The task that puts what was said into the reasons of each open question, and keeps the reasons that were there. */
export const heardTask = (h: Hearing, title: string): GenerateTask => task.worker.generate({
  title, act: modify(DecisionRecord, ["reasons"], { ids: h.ids }), reads: h.reads, mayRead: [...h.mayRead, DecisionRecord], fills: ["id", "reasons"], prompt: h.prompt,
  each: (f): readonly Brief[] => unheardOf(h, f).map(({ q, d }) => ({ about: q.id, inputs: q.shown, fixed: { ...withoutReasons(d.value) } })),
  refuse: refuse(h.heard),
});
/** What is still to do about them. */
export const unheard = (h: Hearing, f: Facts): readonly string[] => unheardOf(h, f).map(({ q }) => `the reasons of the question ${q.id} do not say yet what was said about it`);
