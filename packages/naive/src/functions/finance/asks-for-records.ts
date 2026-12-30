// How a Finance activity asks another owner for a record (EE-345). The activity says what it wants and what about, worked
// out from the records each time it runs, and this file decides what that comes to: a request nobody has raised is raised,
// one the activity raised and nobody has answered is brought up to date or taken back, and an answered one is never
// touched. Something new that an answered request does not say is asked for beside it. Every process of Finance uses it.
import { create, modifyRaised, placeOf, type ModifyAct, type TypedHandle } from "../../engine/program/acts.ts";
import { requestIdFor, type About } from "../../engine/program/request-id.ts";
import { task, taskId, type Check, type ComputeTask, type Facts, type GenerateTask, type Guard, type Prompt, type Rec, type Task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { saysFigures, says, wrongWith, type Figures, type Held } from "./figures-and-words.ts";
import { kept, type Kept } from "./records-of-a-run.ts";

/** Something an answered request may not say yet: the words that would say it, and the word a second request for it is named with. */
export interface News { readonly word: string; readonly says: string }
/** What of these an answered request does not say, by its word. */
export const unsaid = (news: readonly News[]) => (answered: Request): string | undefined => news.find((n) => !says(answered.about, n.says))?.word;
/** What a model puts into words: what it is shown, what it has to say as it is, and what it may not say. */
export interface Words extends Omit<Held, "may"> {
  readonly shows: Readonly<Record<string, unknown>>;
  /** The words turn on something code cannot compare, so while the request is open the model reads it again in each run. */
  readonly reread?: true;
  /** The model may find nothing to ask for. Once a request is answered it is asked whether there is another, named with this word. */
  readonly another?: string;
}
/** A record another owner is asked for. */
export interface Want {
  readonly type: RecordHandle;
  /** The record it is about, by its type and its id, with a word after the id where one record could give two wants of this type. Never a person, and never who asks. Left out when it is about no record. */
  readonly subject?: About;
  /** What falls due again: the last day of the period it is for. It stays the same when the day to file moves, so an answered request still holds. */
  readonly due?: string;
  readonly basis: readonly string[];
  readonly about: string | Words;
  /** The record of the basis that tells its requests from another thing's. The first one, where it is not given. */
  readonly of?: string;
  /** The words of a request beside an answered one, where they are not the same. */
  readonly beside?: string;
  /** What is new since a request was answered, as the word a request beside it is named with. Nothing new, and the answer stands. */
  readonly news?: (_answered: Request) => string | undefined;
}
/** One activity that asks. */
export interface Asking {
  readonly from: string;
  /** The record types it asks for, which is how the ids of its requests begin, so two processes that ask for different things never meet on one. */
  readonly types: readonly [RecordHandle, ...RecordHandle[]];
  /** For a type it asks for, by id: the record types those requests are about, which their names say next. Given where another process asks for the same type about something else. */
  readonly about?: Readonly<Record<string, readonly [RecordHandle, ...RecordHandle[]]>>;
  /** Every one of its requests falls due on a day, which the names say next. */
  readonly dated?: true;
  /** One of its requests can be about no record, so its name is the type and nothing after it. */
  readonly bare?: true;
  /** The types it cannot do without, and those it reads and can. */
  readonly reads: readonly TypedHandle<unknown>[];
  readonly mayRead?: readonly TypedHandle<unknown>[];
  readonly wants: (_f: Facts) => readonly Want[];
  /** What its records must be like before it asks from them. While that does not hold it wants nothing, and can only take back. */
  readonly ready?: Guard;
  /** Whether an open request is no longer needed. Left out, the activity takes nothing back, because only a person does. */
  readonly over?: (_r: Kept<Request>, _f: Facts) => boolean;
}

/** What says how the names of its requests begin. */
type Naming = "types" | "about" | "dated" | "bare";

/** What a want is named by. */
export type Named = Pick<Want, "type" | "subject" | "due">;
/** The record a want is about, with a word after its id. */
export const withWord = (about: About, word: string): About => ({ ...about, id: `${about.id}-${word.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}` });
export const requestOf = (w: Named): string => requestIdFor(w.type, w.subject, w.due);
/** The want a second request beside an answered one is named by. A want about no record has one request. */
const besideAnother = (w: Want, word: string): Want | null => w.subject ? { ...w, subject: withWord(w.subject, word) } : null;
/** The requests this activity raised that nobody has answered. One the runner raised in its name, for a record that is missing, is named without a subject and is not among them. */
export const openOf = (f: Facts, a: Pick<Asking, "from" | Naming>): readonly Kept<Request>[] =>
  kept(f, Request).filter(({ id, value: r }) => r.from === a.from && r.status === "requested" && idsOf(a).ids.some((begins) => id.startsWith(begins)));

type Worded = Want & { readonly about: Words };
const isWorded = (w: Want): w is Worded => typeof w.about !== "string";
/** Where one want stands: nobody was asked, a request of this activity waits, or there is nothing to write. */
type Standing = { readonly at: "to raise"; readonly named: Want; readonly before: readonly string[] } | { readonly at: "open"; readonly request: Request } | { readonly at: "settled"; readonly last?: Request | undefined };
/** Every request for this want: the first, and the ones asked for beside it after a person had answered. */
const familyOf = (f: Facts, wants: readonly Want[], w: Want): readonly Request[] => {
  const base = requestOf(w), of = w.of ?? w.basis[0] ?? "", grows = w.news !== undefined || (isWorded(w) && w.about.another !== undefined);
  const others = wants.map(requestOf).filter((b) => b.length > base.length && b.startsWith(`${base}-`));
  const isBeside = (r: Request): boolean => r.id.startsWith(`${base}-`) && (r.basis?.includes(of) ?? false) && !others.some((b) => r.id === b || r.id.startsWith(`${b}-`));
  return kept(f, Request).map((r) => r.value).filter((r) => r.wants === w.type.id && (r.id === base || (grows && isBeside(r))));
};
const standing = (f: Facts, a: Asking, wants: readonly Want[], w: Want): Standing => {
  const family = familyOf(f, wants, w), open = family.find((r) => r.status === "requested");
  if (!family.length) return { at: "to raise", named: w, before: [] };
  // Another activity that wants the same thing raised this one, so its words are that one's to keep.
  if (open) return open.from === a.from ? { at: "open", request: open } : { at: "settled" };
  const last = family.toSorted((x, y) => (x.raised ?? "").localeCompare(y.raised ?? "") || x.id.length - y.id.length || x.id.localeCompare(y.id)).at(-1);
  const news = isWorded(w) && w.about.another ? w.about.another : last && w.news?.(last);
  const taken = new Set(family.map((r) => r.id)), first = news ? besideAnother(w, news) : null;
  if (!first) return { at: "settled", last };
  let named: Want | null = first;
  for (let n = 2; named && taken.has(requestOf(named)); n++) named = besideAnother(first, String(n));
  return { at: "to raise", named: named ?? first, before: family.map((r) => r.about) };
};
const eachOf = (f: Facts, a: Asking): readonly { readonly want: Want; readonly s: Standing }[] => { const wants = a.wants(f); return wants.map((want) => ({ want, s: standing(f, a, wants, want) })); };
/** The words code gives a request with this id. */
const wordsFor = (w: Want, id: string): string => id !== requestOf(w) && w.beside !== undefined ? w.beside : typeof w.about === "string" ? w.about : "";
/** Whether an open request says what it should. */
const holds = (r: Request, w: Want): boolean => JSON.stringify(r.basis ?? []) === JSON.stringify(w.basis) && (isWorded(w) ? wrongWith(r.about, w.about) === null : r.about === wordsFor(w, r.id));

const fresh = (f: Facts, a: Asking, w: Want) => ({ id: requestIdFor(w.type, w.subject, w.due), wants: w.type.id, from: a.from, ...(w.basis.length ? { basis: [...w.basis] } : {}), raised: f.today.slice(0, 10), status: "requested" as const });
const readsOf = (a: Asking) => ({ reads: a.reads, mayRead: [...a.mayRead ?? [], ...[...a.reads, ...a.mayRead ?? []].some((t) => t.id === Request.id) ? [] : [Request]] });
/** How a day in a name begins. No record type begins with a figure, so a request with a day never meets one without. */
const DAY = "20";
const idsOf = ({ types: [first, ...rest], about, dated, bare }: Pick<Asking, Naming>): { readonly ids: readonly [string, ...string[]] } => {
  const begins = (t: RecordHandle): readonly [string, ...string[]] => {
    const name = `${requestIdFor(t)}${bare ? "" : "--"}`;
    if (dated) return [`${name}${DAY}`];
    const [one, ...more] = about?.[t.id] ?? [];
    return one ? [`${name}${one.id}--`, ...more.map((r) => `${name}${r.id}--`)] : [name];
  };
  return { ids: [...begins(first), ...rest.flatMap(begins)] };
};
const rewrites = (types: Pick<Asking, Naming>, first: "about" | "status", ...rest: readonly "basis"[]): ModifyAct => ({ ...modifyRaised(Request, [first, ...rest]), ...idsOf(types) });

/** Code raises each request nobody has raised yet. */
export const raise = (a: Asking, title: string): ComputeTask => task.code.compute({
  title, act: create(Request, "id", idsOf(a)), ...readsOf(a),
  compute: (f) => eachOf(f, a).flatMap(({ want: w, s }) => s.at === "to raise" && !isWorded(w) ? [s.named].map((named) => ({ id: requestOf(named), value: { ...fresh(f, a, named), about: wordsFor(w, requestOf(named)) } })) : []),
});
/** Code brings each open request of its own up to date. */
export const update = (a: Asking, title: string): ComputeTask => task.code.compute({
  title, act: rewrites(a, "about", "basis"), ...readsOf(a),
  compute: (f) => eachOf(f, a).flatMap(({ want: w, s }) => s.at === "open" && !isWorded(w) && !holds(s.request, w) ? [{ id: s.request.id, value: { ...s.request, about: wordsFor(w, s.request.id), basis: [...w.basis] } }] : []),
});
const overIn = (f: Facts, a: Asking): readonly Kept<Request>[] => { const { over } = a; return over ? openOf(f, a).filter((r) => over(r, f)) : []; };
/** Code takes back each open request of its own that is no longer needed. */
export const takeBack = (a: Asking, title: string): ComputeTask => task.code.compute({
  title, act: rewrites(a, "status"), ...readsOf(a),
  compute: (f) => overIn(f, a).map((r) => ({ id: r.id, value: { ...r.value, status: "withdrawn" } })),
});

interface Asked { readonly id: string; readonly want: Worded; readonly named: Want; readonly request?: Request; readonly before?: readonly string[] }
const toDraft = (f: Facts, a: Asking): readonly Asked[] => eachOf(f, a).flatMap(({ want, s }) => s.at === "to raise" && isWorded(want) ? [{ id: requestOf(s.named), want, named: s.named, before: s.before }] : []);
const toRedraft = (f: Facts, a: Asking): readonly Asked[] => eachOf(f, a).flatMap(({ want, s }) => s.at === "open" && isWorded(want) && (want.about.reread || !holds(s.request, want)) ? [{ id: s.request.id, want, named: want, request: s.request }] : []);
const refuseBy = (toWrite: (_f: Facts, _a: Asking) => readonly Asked[], a: Asking) => (d: Rec, f: Facts): string | null => {
  const asked = toWrite(f, a).find((x) => x.id === d.id);
  return asked ? wrongWith(String(d.value["about"] ?? ""), asked.want.about) : `${d.id} is not a request to write`;
};
const shownFor = (w: Worded) => ({ ...w.about.shows, ...(w.about.opens === undefined ? {} : { begin_with: w.about.opens }), must_say: w.about.must, ...(w.about.never?.length ? { must_not_say: w.about.never } : {}) });
/** A model words each request for a record of this type that nobody has raised yet. It is shown what was asked for and answered before. */
export const draft = (a: Asking, type: RecordHandle, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: create(Request, "id", idsOf({ ...a, types: [type] })), ...readsOf(a), fills: ["id", "about"], prompt, refuse: refuseBy(toDraft, a),
  each: (f) => toDraft(f, a).filter((x) => x.want.type.id === type.id).map(({ want, named, before = [] }) => ({ about: requestIdFor(named.type, named.subject, named.due), inputs: { ...shownFor(want), ...(before.length ? { asked_before: before } : {}) }, fixed: fresh(f, a, { ...want, subject: named.subject }) })),
});
/** A model words an open request again once it no longer holds. It is shown the words that stand, and an empty answer keeps them. */
export const redraft = (a: Asking, type: RecordHandle, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: rewrites({ ...a, types: [type] }, "about", "basis"), ...readsOf(a), fills: ["id", "about"], prompt, refuse: refuseBy(toRedraft, a),
  each: (f) => toRedraft(f, a).flatMap(({ id, want, request }) => {
    if (want.type.id !== type.id || !request) return [];
    const { about, ...rest } = request;
    return [{ about: id, inputs: { ...shownFor(want), standing: about }, fixed: { ...rest, basis: [...want.basis] } }];
  }),
});
/**
 * The tasks of an activity whose requests code words, by the ids they run under: ask, bring up to date, and take back.
 * Taking back is last, because it waits for a person's yes, and what is written after it would wait too. `first` leaves
 * room for tasks of its own before them.
 */
export const asksInCode = (a: Asking, title = "Ask for each record that is needed", first = 1): Readonly<Record<string, Task>> => Object.fromEntries([
  raise(a, title), update(a, `${title}, as it now stands`), ...(a.over ? [takeBack(a, "Take back each request that is no longer needed")] : []),
].map((t, i) => [taskId(a.from, first + i), t]));

/** What is still to do about the requests: one not raised and one that is out of date. One taken back is not in it, because it waits for a person's yes. A model may find nothing new, so where it is only asked for another, nothing written is an answer. */
export const notAsked = (f: Facts, a: Asking): readonly string[] => [
  ...eachOf(f, a).flatMap(({ want: w, s }) => s.at === "to raise" ? (isWorded(w) && w.about.another && !f.undrafted?.size ? [] : [`the request ${requestOf(s.named)} is not raised yet`])
    : s.at === "open" && !holds(s.request, w) ? [`the request ${s.request.id} is out of date`] : []),
];
/** Requests that were answered and no longer say what is wanted. They stand, so what is new has to be asked by a person. */
export const overtaken = (f: Facts, a: Asking): readonly string[] => eachOf(f, a).flatMap(({ want: w, s }) =>
  s.at === "settled" && s.last?.from === a.from && !isWorded(w) && s.last.about !== wordsFor(w, s.last.id) ? [`the request ${s.last.id} is ${s.last.status} already, and what is wanted now is: ${wordsFor(w, s.last.id)}`] : []);
/** The exit check of an activity that asks: each want is asked for in words that hold, and then what `then` checks. */
export const askedFor = (a: Asking, words: string, then: Check): Check => ({
  says: words, reads: [...new Set([...then.reads, placeOf(Request)])],
  check: (f) => { const left = notAsked(f, a); return left.length ? { ok: false, why: left.join("; ") } : then.check(f); },
});
/** An activity that says what its records must be like before it asks. */
export type Guarded = Asking & Required<Pick<Asking, "ready">>;
/** The guard of such an activity: its records are good enough, or a request it raised has lost its ground and is taken back. */
export const opensToAsk = (a: Guarded): Guard => ({ ...a.ready, holds: (f) => a.ready.holds(f) || overIn(f, a).length > 0 });
/** Its exit check: every request is there and says what the records say. Then it says the figures, which only good records give. */
export const askedAndSaid = (a: Guarded, figures: (_f: Facts) => Figures, notes?: (_f: Facts) => readonly string[]): Check => {
  const said = saysFigures("the figures are said", [...a.reads, ...a.mayRead ?? []], figures, notes);
  return askedFor(a, "each request that is needed is raised and up to date, and the figures are said", { ...said, check: (f) => a.ready.holds(f) ? said.check(f) : { ok: true, why: "there is nothing left to ask for" } });
};
