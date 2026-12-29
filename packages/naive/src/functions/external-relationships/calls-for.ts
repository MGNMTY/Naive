// The one shape of an activity whose rule is: a record calls for something, so ask its owner for it, or put a question
// to a person. Code settles every word. An activity says which records call for what; this file does the rest.
//
//   asksFor          one request for each thing called for, named by requestIdFor after what is wanted, what it is about and the day it falls due
//   putsToAPerson    one open decision for each question called for
//
// Both write what is called for and not there yet. When the records change, an open one is worded again; when nothing
// calls for it any more, it says so. One a person has answered is left as it stands, because the answer is theirs. So is
// one that somebody else raised, a person or another process, under a name that begins as its own do.
// An activity whose records call for nothing stays closed and writes nothing. The runner asks a person for every record a
// closed activity's guard reads, so the guard reads only what the activity `needs`, and nobody is asked for the rest.

import { BLOCKS } from "../../engine/kinds/blocks.ts";
import { statusIn } from "../../engine/kinds/record-kind.ts";
import { create, modify, modifyRaised, placeOf, type Act, type TypedHandle } from "../../engine/program/acts.ts";
import { routeOf } from "../../engine/program/records.ts";
import { activity, task, taskId, type Activity, type Facts, type Rec } from "../../engine/program/program.ts";
import { requestIdFor, wantIn, type About } from "../../engine/program/request-id.ts";
import { addDays } from "../../platform/clock.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";

/** A record of the business: its id, how another record cites it, and what it holds. */
export type Live<T> = { readonly id: string; readonly ref: string; readonly value: T };
/** Every record of one type a run can see. One that does not say where it stands is where its type's lifecycle starts, such as an open dispute. */
export const live = <T>(f: Facts, type: TypedHandle<T>): readonly Live<T>[] => {
  const place = placeOf(type), block = BLOCKS.find((b) => b.record === type.id && b.list === null);
  // The router checked each record against its schema when it was written, so its value has the type's shape.
  return (f.records.get(place) ?? []).map((r) => ({ id: r.id, ref: routeOf(place, r.id), value: { ...r.value, ...(block && r.value[block.at] == null ? { [block.at]: statusIn(block, r.value) } : {}) } as T }));
};
/** Whether a day is at most this many days off, or has passed. */
export const dueBy = (f: Facts, day: string | null | undefined, days: number): boolean => !!day && day <= addDays(f.today, days);
/** Whether a day is still to come and at most this many days off. */
export const within = (f: Facts, day: string | null | undefined, days: number): boolean => !!day && day >= f.today && dueBy(f, day, days);

/** One thing to ask another record's owner for. `due` is the day it falls due, for what falls due again: the request's name carries it, so the next time is asked about too (EE-600). `basis` cites what calls for it, the record that decides it first. */
export type Asked = { readonly wants: RecordHandle; readonly subject: About; readonly due?: string | null | undefined; readonly about: string; readonly basis: readonly [string, ...string[]] };
/** One question for a person, and the record that raises it. */
export type Question = {
  /** What the activity's questions are named by, then the id of the record that raises this one. */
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
  /** Those of `reads` somebody is asked for when there is none. With none of the others there is nothing to do, and nobody is asked. */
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
  /** What a person added to an open one, put back into its new words. */
  readonly keeps?: (_r: Rec, _next: Value) => Value;
  /** Whether another activity raised it, no longer calls for it and may hand it on to this one. */
  readonly handedOn?: (_r: Rec) => boolean;
};

const processOf = (element: string): string => element.split(".").slice(0, 3).join(".");

const built = <C>(form: Form<C>, k: Kind<C>): Activity => {
  const place = placeOf(k.record), there = (f: Facts): readonly Rec[] => f.records.get(place) ?? [];
  const called = (f: Facts): readonly Rec[] => form.calls(f).map((c) => k.drawn(c, f.today));
  const missing = (f: Facts): readonly Rec[] => { const has = new Set(there(f).map((r) => r.id)); return called(f).filter((c) => !has.has(c.id)); };
  const stale = (f: Facts): readonly Rec[] => {
    const now = new Map(called(f).map((c) => [c.id, c.value]));
    return there(f).flatMap((r) => {
      const said = k.open(r) ? now.get(r.id) ?? k.lapsed(r) : k.handedOn?.(r) ? now.get(r.id) : null;
      if (!said) return [];
      const next = k.keeps?.(r, said) ?? said;
      const owned = k.word.act === "modify" ? k.word.owns : [], value = { ...r.value, ...Object.fromEntries(owned.flatMap((o) => o in next ? [[o, next[o]]] : [])) };
      return JSON.stringify(value) === JSON.stringify(r.value) ? [] : [{ id: r.id, value }];
    });
  };
  // A process that is one piece of work holds it as its first activity, so its tasks are numbered below that.
  const at = processOf(form.activity) === form.activity ? taskId(form.activity, 1) : form.activity;
  // Where a record that calls for something is not there, nothing is called for, so only what somebody is asked for is needed.
  const needs = form.needs ?? [], mayRead = [...form.reads.filter((r) => !needs.some((n) => n.id === r.id)), ...form.mayRead ?? [], k.record], places = [...form.reads, ...form.mayRead ?? [], k.record].map(placeOf);
  return activity({
    title: form.title,
    // The entry reads what this activity writes as well, because a run that waits on no record at all counts as failed. It
    // opens again when a sibling lets go of a request this one still wants, so what is left to do is looked at each time.
    entry: { says: form.opens, reads: [...needs.map(placeOf), place], holds: (f) => missing(f).length + stale(f).length > 0 },
    exit: { says: `wherever ${form.opens}, it is written, and nothing open says more than the records do`, reads: places, check: (f) => {
      const left = [...missing(f), ...stale(f)].map((r) => r.id);
      if (left.length) return { ok: false, why: `not as the records stand: ${left.join(", ")}` };
      const now = called(f).map((r) => r.id);
      return { ok: true, why: now.length ? `the records call for ${now.join(", ")}, and each is there` : "the records call for nothing" };
    } },
    tasks: {
      [taskId(at, 1)]: task.code.compute({ title: "Draw up what the records call for", act: k.draw, reads: needs, mayRead, compute: missing }),
      [taskId(at, 2)]: task.code.compute({ title: "Word again what is still open", act: k.word, reads: needs, mayRead, compute: stale }),
    },
  });
};

/** What a request says once the record it was raised from first no longer calls for it. */
const doNothing = (r: Rec): string | null => { const by = (r.value["basis"] as readonly string[] | undefined)?.[0]; return by === undefined ? null : `Do nothing: ${by} no longer calls for this`; };
/** Whether a request nobody has answered is one of these. The runner's own, for a record type that is not there at all, is named after the type alone. */
const waiting = (r: Rec): boolean => r.value["status"] === "requested" && (wantIn(r.id)?.about ?? null) !== null;

/** Raises a request for each thing its records call for. */
export const asksFor = (form: Form<Asked>): Activity => built(form, {
  record: Request, draw: create(Request), word: modifyRaised(Request, ["about", "from", "basis"]),
  drawn: (c, today) => {
    const id = requestIdFor(c.wants, c.subject, c.due);
    return { id, value: { id, wants: c.wants.id, about: c.about, from: form.activity, basis: c.basis, raised: today, status: "requested" } };
  },
  open: (r) => r.value["from"] === form.activity && waiting(r),
  lapsed: (r) => { const about = doNothing(r); return about === null ? null : { about }; },
  // Two activities may want one thing for one subject and share the request. A run changes only what its own process raised.
  handedOn: (r) => waiting(r) && processOf(String(r.value["from"])) === processOf(form.activity) && r.value["about"] === doNothing(r),
});

type Said = { readonly claim: string; readonly citations?: readonly { readonly ref: string }[]; readonly given_by?: { readonly kind?: string } };
const reasonsOf = (value: Value): readonly Said[] => (value["reasons"] as readonly Said[] | undefined) ?? [];
/** The record a decision's first reason cites. */
const citedBy = (r: Rec): string | undefined => reasonsOf(r.value)[0]?.citations?.[0]?.ref;
/** An open decision's new words, with the options and the reasons a person added to it after them. The activity's own reasons cite the record that raised it, and no person gave them. */
const withTheirs = (r: Rec, next: Value): Value => {
  const ours = citedBy(r), options = next["options"] as readonly string[] | undefined;
  // The router writes on each reason who gave it (EE-683), so a claim that stands keeps its giver, or it would look worded anew at every run.
  const givers = new Map(reasonsOf(r.value).flatMap((x) => x.given_by === undefined ? [] : [[x.claim, x.given_by]]));
  return {
    ...next, reasons: [...reasonsOf(next).map((x) => givers.has(x.claim) ? { ...x, given_by: givers.get(x.claim) } : x), ...reasonsOf(r.value).filter((x) => x.given_by?.kind === "person" || x.citations?.[0]?.ref !== ours)],
    ...(options ? { options: [...options, ...(r.value["options"] as readonly string[]).filter((o) => !options.includes(o))] } : {}),
  };
};
/** Opens a decision for each question its records raise. `named` starts the id of every one, and the id of the record that raises it ends it, which is how it knows its own.
 *  What a person adds to an open one stays, except where records name the options, such as the people of the business: then one they no longer name goes, whoever added it. */
export const putsToAPerson = (form: Form<Question> & { readonly named: string; readonly optionsFromRecords?: true }): Activity => built(form, {
  record: DecisionRecord, draw: create(DecisionRecord, "id", { ids: [form.named] }), word: modify(DecisionRecord, ["question", "options", "reasons"], { ids: [form.named] }),
  drawn: ({ cites, reasons, ...q }) => ({ id: q.id, value: { ...q, reasons: reasons.map((r) => ({ ...r, citations: [{ ref: cites }] })), status: "open" } }),
  open: (r) => r.value["status"] === "open" && r.id.startsWith(form.named) && [...form.reads, ...form.mayRead ?? []].some((t) => citedBy(r) === routeOf(placeOf(t), r.id.slice(form.named.length))),
  keeps: (r, next) => form.optionsFromRecords && next["options"] ? { ...withTheirs(r, next), options: next["options"] } : withTheirs(r, next),
  lapsed: (r) => {
    const ref = citedBy(r);
    return ref === undefined ? null : { reasons: [{ kind: "context", claim: `The ground for this question is gone: ${ref} no longer raises it. Withdraw it`, citations: [{ ref }] }] };
  },
});
