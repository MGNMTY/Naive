// The two things an Assets activity may do when it owns no record to write: ask the owner of a record for it, or put a
// choice to a person. Code settles everything but the words, and a model only words them. The activity says what it wants
// written from what the business holds now, and this turns that into its tasks and its exit check:
//
//   - one task writes the record when it is not there yet;
//   - a second words it again when what it rests on has changed, for as long as nobody has answered it;
//   - a record a person has answered stands as it is.
//
// `mustSay` is what holds a model to the facts: words that leave one out are refused, and words that no longer hold one
// are out of date. `onlyWhile` is the other half: a phrase that stopped being so makes them out of date too. Used by the program.ts of each process that has such an activity.
import { create, modify, modifyRaised, placeOf } from "../../engine/program/acts.ts";
import { type Brief, type Check, type Facts, type Guard, type Rec, type Task, task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Json } from "../../records/validate.ts";

export type Value = { readonly [k: string]: Json };
/** One record this activity wants there: the fields code settles, what the model is shown, and each fact its words must hold. */
export type Wanted = { readonly id: string; readonly settled: Value; readonly shows: Readonly<Record<string, unknown>>; readonly mustSay: readonly string[];
  /** The phrases that are said only while something is so, such as "nobody has signed for it". One that `mustSay` does not hold today is untrue today. */
  readonly onlyWhile?: readonly (string | RegExp)[] };
export type Wants = (_f: Facts) => readonly Wanted[];
/** What the tasks read: the types the activity cannot begin without, and the ones it can. */
type Reads = { readonly title: string; readonly reads: readonly RecordHandle[]; readonly mayRead: readonly RecordHandle[]; readonly words: string; readonly wants: Wants; /** How the id of each record it writes begins, so no two processes ever write the same one. */ readonly ids: string };
export type Part = { readonly tasks: readonly [Task, Task]; readonly finished: (_f: Facts) => boolean };

/** The records of a type that were not taken back, which is what a status of `gone` says. */
export const live = (f: Facts, type: RecordHandle, gone?: string): readonly Value[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => r.value as Value).filter((v) => gone === undefined || v["status"] !== gone);
/** A record as `basis` and a citation name it. A type kept as one file is named by its type. */
export const refOf = (type: RecordHandle, v: Value): string => `${type.id}/${typeof v["id"] === "string" ? v["id"] : type.id}`;
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

const there = (f: Facts, type: RecordHandle, id: string): Rec | undefined => (f.records.get(placeOf(type)) ?? []).find((r) => r.id === id);
/** What is wrong with its words today: each fact they leave out, and each phrase they hold that is no longer so. */
const untrue = (w: Wanted, value: Rec["value"], worded: readonly string[]): readonly string[] => {
  const text = JSON.stringify(worded.map((k) => value[k] ?? "")), inText = (x: string): string => JSON.stringify(x).slice(1, -1);
  const found = (x: string | RegExp, where: string): string | undefined => typeof x === "string" ? (where.includes(inText(x)) ? x : undefined) : x.exec(where)?.[0];
  return [
    ...w.mustSay.filter((x) => !text.includes(inText(x))).map((x) => `it does not say "${x}"`),
    ...(w.onlyWhile ?? []).flatMap((x) => { const said = found(x, text); return said !== undefined && !w.mustSay.some((y) => found(x, inText(y)) !== undefined) ? [`it says "${said}", which is not so`] : []; }),
  ];
};

const part = (type: RecordHandle, open: string, worded: readonly string[], again: readonly string[], x: Reads, make: (_brief: { readonly each: (_f: Facts) => readonly Brief[]; readonly refuse: (_d: Rec, _f: Facts) => string | null }, _new: boolean) => Task): Part => {
  const stale = (f: Facts, w: Wanted): boolean => {
    const now = there(f, type, w.id);
    return now !== undefined && now.value["status"] === open && (again.some((k) => k in w.settled && !same(now.value[k], w.settled[k])) || untrue(w, now.value, worded).length > 0);
  };
  const brief = (w: Wanted): Brief => ({ about: w.id, inputs: { ...w.shows, must_say: w.mustSay }, fixed: w.settled });
  const refuse = (d: Rec, f: Facts): string | null => {
    const w = x.wants(f).find((y) => y.id === d.id), wrong = w ? untrue(w, d.value, worded) : [];
    return wrong.length ? `${d.id}: ${wrong.join(", and ")}` : null;
  };
  return {
    tasks: [
      make({ each: (f) => x.wants(f).filter((w) => !there(f, type, w.id)).map(brief), refuse }, true),
      make({ each: (f) => x.wants(f).filter((w) => stale(f, w)).map(brief), refuse }, false),
    ],
    finished: (f) => x.wants(f).every((w) => there(f, type, w.id) !== undefined && !stale(f, w)),
  };
};

/** Asks the owner of a record for it. The door refuses this function's own write of it. */
export const asking = (x: Reads): Part => part(Request, "requested", ["about"], ["basis"], x, (b, isNew) => task.worker.generate({
  title: isNew ? x.title : `${x.title}, again, because what it rests on has changed`, reads: x.reads, mayRead: x.mayRead, fills: ["id", "about"], prompt: { id: "request-words", text: x.words }, ...b,
  act: isNew ? create(Request, "id", { ids: [x.ids] }) : { ...modifyRaised(Request, ["about", "basis"]), ids: [x.ids] },
}));
/** Puts a choice to a person. It is done only once they have answered. */
export const deciding = (x: Reads): Part => {
  const p = part(DecisionRecord, "open", ["candidates", "reasons"], ["question", "due"], x, (b, isNew) => task.worker.generate({
    title: isNew ? x.title : `${x.title}, again, because what it rests on has changed`, reads: x.reads, mayRead: x.mayRead, fills: ["id", "candidates", "reasons"], prompt: { id: "decision-words", text: x.words }, ...b,
    act: isNew ? create(DecisionRecord, "id", { ids: [x.ids] }) : modify(DecisionRecord, ["candidates", "reasons", "question", "due"], { ids: [x.ids] }),
  }));
  return { ...p, finished: (f) => p.finished(f) && x.wants(f).every((w) => answerTo(f, w.id) !== null) };
};
/** The answer a person gave to a decision, or null while it is open. */
export const answerTo = (f: Facts, id: string): string | null => {
  const v = there(f, DecisionRecord, id)?.value;
  return v?.["status"] === "decided" && typeof v["answer"] === "string" ? v["answer"] : null;
};

/** The fields code settles of a request. `basis` cites each record it was made from. */
export const settledRequest = (from: string, wants: string, today: string, basis: readonly string[]): Value => ({ wants, from, basis: [...basis], raised: today, status: "requested" });
/** The fields code settles of a decision. `due` is a day, and is left out when nothing says one. */
export const settledDecision = (question: string, kind: string, due: string | undefined): Value => ({ question, class: kind, ...(due ? { due: `${due}T00:00:00Z` } : {}), status: "open" });

/** The entry guard: the records it cannot do without are there and good enough, or it says which is not. */
export const entryOf = (says: string, reads: readonly RecordHandle[], lacks: (_f: Facts) => string | null): Guard => ({ says, reads: reads.map(placeOf), holds: (f) => lacks(f) === null, lacks: (f) => lacks(f) ?? says });
/** The exit check: every part is finished. */
export const exitOf = (says: string, reads: readonly RecordHandle[], ...parts: readonly Part[]): Check => ({
  says, reads: [...new Set([...reads, Request, DecisionRecord].map(placeOf))],
  check: (f) => parts.every((p) => p.finished(f)) ? { ok: true, why: says } : { ok: false, why: `not yet: ${says}` },
});
/** The parts' tasks under the activity's own number. */
export const tasksOf = (activity: string, ...parts: readonly Part[]): Readonly<Record<string, Task>> => Object.fromEntries(parts.flatMap((p) => p.tasks).map((t, n) => [`${activity}.N${n + 1}`, t]));
