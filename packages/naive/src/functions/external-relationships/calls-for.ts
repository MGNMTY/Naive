// The one shape of an activity whose rule is: a record calls for something, so ask its owner for it, or put a question
// to a person. Code settles every word. An activity says which records call for what; this file does the rest.
//
//   asksFor          one request for each thing called for, named wants-<type>-<subject>
//   putsToAPerson    one open decision for each question called for
//
// Both write what is called for and not there yet. When the records change, an open one is worded again; when nothing
// calls for it any more, it says so. One a person has answered is left as it stands, because the answer is theirs.
// An activity whose records call for nothing is met with nothing written. The runner asks a person for every record a
// closed activity's guard reads, so the guard reads only what the activity `needs`, and nobody is asked for the rest.

import { create, modify, modifyRaised, placeOf, type Act, type TypedHandle } from "../../engine/program/acts.ts";
import { activity, has, task, taskId, type Activity, type Facts, type Guard, type Rec } from "../../engine/program/program.ts";
import { addDays } from "../../platform/clock.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";

/** A record of the business: its id, how another record cites it, and what it holds. */
export type Live<T> = { readonly id: string; readonly ref: string; readonly value: T };
/** Every record of one type a run can see. */
export const live = <T>(f: Facts, type: TypedHandle<T>): readonly Live<T>[] => {
  const place = placeOf(type);
  // The router checked each record against its schema when it was written, so its value has the type's shape.
  return (f.records.get(place) ?? []).map((r) => ({ id: r.id, ref: place.endsWith(`/${r.id}`) ? place : `${place}/${r.id}`, value: r.value as T }));
};
/** Whether a day is still to come and at most this many days off. */
export const within = (f: Facts, day: string | null | undefined, days: number): boolean => !!day && day >= f.today && day <= addDays(f.today, days);

/** One thing to ask another record's owner for. `basis` cites what calls for it, the record that decides it first. */
export type Asked = { readonly wants: RecordHandle; readonly subject: string; readonly about: string; readonly basis: readonly [string, ...string[]] };
/** One question for a person, and the record that raises it. */
export type Question = {
  readonly id: string;
  readonly question: string;
  readonly options: readonly [string, ...string[]];
  readonly reasons: readonly [Reason, ...Reason[]];
  readonly cites: string;
};
export type Reason = { readonly kind: "for" | "against" | "context"; readonly claim: string };

type Form<C> = {
  /** The activity's own number, or the process's where it is one piece of work. The program then keys it `<process>.N1`. */
  readonly activity: string;
  readonly title: string;
  /** What calls for something, in words. */
  readonly opens: string;
  /** The records that call for something. */
  readonly reads: readonly [RecordHandle, ...RecordHandle[]];
  /** The records it looks at when they are there. */
  readonly mayRead?: readonly RecordHandle[];
  /** Those of `reads` somebody is asked for when there is none. Of the others there may be none, which calls for nothing. */
  readonly needs?: readonly RecordHandle[];
  readonly calls: (_f: Facts) => readonly C[];
};
type Value = Readonly<Record<string, unknown>>;
type Kind<C> = {
  readonly record: RecordHandle;
  readonly draw: Act;
  readonly word: Act;
  readonly drawn: (_c: C, _today: string) => Rec;
  /** Whether the activity raised it, and nobody has answered it yet. */
  readonly open: (_r: Rec) => boolean;
  /** What it says now that nothing calls for it, or null when it does not say what called for it. */
  readonly lapsed: (_r: Rec) => Value | null;
};

const ALWAYS: Guard = { says: "nothing has to be there first", reads: [], holds: () => true };

const built = <C>(form: Form<C>, k: Kind<C>): Activity => {
  const place = placeOf(k.record), there = (f: Facts): readonly Rec[] => f.records.get(place) ?? [];
  const called = (f: Facts): readonly Rec[] => form.calls(f).map((c) => k.drawn(c, f.today));
  const missing = (f: Facts): readonly Rec[] => { const has = new Set(there(f).map((r) => r.id)); return called(f).filter((c) => !has.has(c.id)); };
  const stale = (f: Facts): readonly Rec[] => {
    const now = new Map(called(f).map((c) => [c.id, c.value]));
    return there(f).filter(k.open).flatMap((r) => {
      const next = now.get(r.id) ?? k.lapsed(r);
      if (!next) return [];
      const owned = k.word.act === "modify" ? k.word.owns : [], value = { ...r.value, ...Object.fromEntries(owned.map((o) => [o, next[o]])) };
      return JSON.stringify(value) === JSON.stringify(r.value) ? [] : [{ id: r.id, value }];
    });
  };
  // A process that is one piece of work holds it as its first activity, so its tasks are numbered below that.
  const at = form.activity.split(".").length === 3 ? taskId(form.activity, 1) : form.activity;
  const reads = form.reads, mayRead = [...form.mayRead ?? [], k.record], places = [...reads, ...mayRead].map(placeOf);
  return activity({
    title: form.title,
    entry: form.needs?.length ? has(...form.needs.map(placeOf)) : ALWAYS,
    exit: { says: `wherever ${form.opens}, it is written, and nothing open says more than the records do`, reads: places, check: (f) => {
      const left = [...missing(f), ...stale(f)].map((r) => r.id);
      if (left.length) return { ok: false, why: `not as the records stand: ${left.join(", ")}` };
      const now = called(f).map((r) => r.id);
      return { ok: true, why: now.length ? `the records call for ${now.join(", ")}, and each is there for a person` : "the records call for nothing" };
    } },
    tasks: {
      [taskId(at, 1)]: task.code.compute({ title: "Draw up what the records call for", act: k.draw, reads, mayRead, compute: missing }),
      [taskId(at, 2)]: task.code.compute({ title: "Word again what is still open", act: k.word, reads, mayRead, compute: stale }),
    },
  });
};

/** Whether a request nobody has answered is one of these. The runner's own, for a record type that is not there at all, is named after the type alone. */
const waiting = (r: Rec): boolean => r.value["status"] === "requested" && r.id.startsWith(`wants-${String(r.value["wants"])}-`);

/** Raises a request for each thing its records call for. */
export const asksFor = (form: Form<Asked>): Activity => built(form, {
  record: Request, draw: create(Request), word: modifyRaised(Request, ["about"]),
  drawn: (c, today) => {
    const id = `wants-${c.wants.id}-${c.subject}`;
    return { id, value: { id, wants: c.wants.id, about: c.about, from: form.activity, basis: c.basis, raised: today, status: "requested" } };
  },
  open: (r) => r.value["from"] === form.activity && waiting(r),
  lapsed: (r) => { const by = (r.value["basis"] as readonly string[] | undefined)?.[0]; return by === undefined ? null : { about: `Do nothing: ${by} no longer calls for this` }; },
});

/** Opens a decision for each question its records raise. `named` starts the id of every one, which is how it knows its own. */
export const putsToAPerson = (form: Form<Question> & { readonly named: string }): Activity => built(form, {
  record: DecisionRecord, draw: create(DecisionRecord), word: modify(DecisionRecord, ["question", "options", "reasons"]),
  drawn: ({ cites, reasons, ...q }) => ({ id: q.id, value: { ...q, reasons: reasons.map((r) => ({ ...r, citations: [{ ref: cites }] })), status: "open" } }),
  open: (r) => r.id.startsWith(form.named) && r.value["status"] === "open",
  lapsed: (r) => {
    const ref = (r.value["reasons"] as readonly { readonly citations?: readonly { readonly ref: string }[] }[] | undefined)?.[0]?.citations?.[0]?.ref;
    return ref === undefined ? null : { question: r.value["question"], options: r.value["options"], reasons: [{ kind: "context", claim: `The ground for this question is gone: ${ref} no longer raises it. Withdraw it`, citations: [{ ref }] }] };
  },
});
