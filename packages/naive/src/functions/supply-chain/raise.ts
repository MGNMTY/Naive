// How Supply Chain's activities ask for something: a request to whoever owns the record wanted, a draft
// forecast, or a decision only a person makes. Each activity has one rule beside its element that says what it wants from the records there are, and
// `raises` makes that rule its task. What each writes is agreed in `silent-activities.ts`.
import { type CreateAct, type OwnRecords, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { type Check, type Facts, ofOwn, type Rec, task } from "../../engine/program/program.ts";
import { requestIdFor } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";

/** One record of a type, with its fields typed. */
export type Held<T> = { readonly id: string; readonly value: T };
/** The records of a type the run read. A draft nobody approved is not among them, and a type nobody wrote is empty. */
export const held = <T>(f: Facts, type: TypedHandle<T>): readonly Held<T>[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => ({ id: r.id, value: r.value as T }));

/** How a basis names a record: its type and its id. */
export const named = (type: RecordHandle, id: string): string => `${type.id}/${id}`;

/** What one activity wants once. `subject` is the record it is about, with the part of it when one record has several wants, so that two different wants never share a name. */
export type Want = { readonly from: string; readonly wants: RecordHandle; readonly subject: { readonly type: RecordHandle; readonly id: string }; readonly about: string; readonly basis: readonly string[] };
/** The request for a want, named after the record wanted and never after who asks. */
export const request = (w: Want): Rec => {
  const id = requestIdFor(w.wants, w.subject);
  return { id, value: { id, from: w.from, wants: w.wants.id, about: w.about, basis: [...new Set(w.basis)], status: "requested" } };
};

/** The request for a want whose words hold a figure. When the figure moved while the first request waits, a second one names the first, which is left as it is. */
export const requestAgain = (f: Facts, w: Want): Rec => {
  const next = request(w), first = held(f, Request).find((r) => r.id === next.id);
  if (first === undefined || first.value.status !== "requested" || first.value.about === w.about) return next;
  const id = requestIdFor(w.wants, { ...w.subject, for: "changed-since" });
  return { id, value: { ...next.value, id, basis: [named(Request, first.id), ...new Set(w.basis)] } };
};

/** A question only a person answers, left open with its options. */
export const question = (id: string, asked: string, options: readonly string[], note: string): Rec =>
  ({ id, value: { id, question: asked, status: "open", options, note } });

/** What an activity wants, worked out from the records. It returns every want that stands; one already written is left alone. */
export type Rule = (_f: Facts) => readonly Rec[];

/** What the activity reads and found none of that it can use, in the words a person reads. Null when it found some of every type. */
const without = (f: Facts, mayRead: readonly (RecordHandle | OwnRecords)[]): string | null => {
  const none = mayRead.map((r) => ("own" in r ? r.own : r)).filter((r) => (f.records.get(placeOf(r)) ?? []).length === 0).map((r) => `no ${r.id.replaceAll("-", " ")}`);
  return none.length === 0 ? null : `the business has ${none.length > 1 ? `${none.slice(0, -1).join(", ")} and ${none.at(-1)}` : none[0]} yet that it can use`;
};

/** The guard, check and task of an activity that raises what its rule says. The act names how its records begin, so the runner refuses any other and no two processes write one record. What it has already asked is in the facts because the task writes it, so it is not named as a read: a read says another process's record changes the answer. It opens on whatever is there, because a rule with too little to go on wants nothing. */
export const raises = (activity: string, title: string, act: CreateAct, mayRead: readonly (RecordHandle | OwnRecords)[], rule: Rule) => {
  const kept = act.place, [first, ...more] = mayRead.filter((r): r is OwnRecords => "own" in r);
  const exit: Check = {
    says: "everything it wants has been raised",
    reads: [],
    check: (f) => {
      const there = new Set((f.records.get(kept) ?? []).map((r) => r.id)), wanted = rule(f), silent = wanted.filter((r) => !there.has(r.id)).map((r) => r.id);
      if (wanted.length === 0 && ![...there].some((id) => act.ids?.some((begins) => id.startsWith(begins)))) { const none = without(f, mayRead); return { ok: true, why: `it raised nothing, because ${none ?? "nothing in the records asks for it"}` }; }
      return silent.length > 0 ? { ok: false, why: `nobody was asked for ${silent.join(", ")}` } : { ok: true, why: "all it wants has been raised" };
    },
  };
  return {
    entry: { says: "it opens on whatever is there, and wants nothing when that is too little", reads: [], holds: () => true },
    exit: first === undefined ? exit : ofOwn(activity, exit, first, ...more),
    tasks: { [`${activity}.N1`]: task.code.compute({ title, act, reads: [], mayRead, compute: rule }) },
  };
};
