// What the programs of Finance share when an activity works figures out or asks another part of the business for a record:
// reading records by their type, a guard that says what is wrong with them, the lines that say a figure, and the tasks
// that open a request, bring it up to date and take it back. A figure is said in the run and stored nowhere.
import { Struct } from "effect";
import { create, modifyRaised, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { requestIdFor, type Handle } from "../../engine/program/import.ts";
import { task, taskId, type Brief, type Check, type Facts, type Guard, type Prompt, type Rec, type Task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";

/** One record as a rule reads it. `held` names the draft it waits in, when this run wrote it and a person has not said yes. */
export interface Kept<T> { readonly id: string; readonly value: T; readonly held?: string }
/** Every record of a type the run sees. The door held each one to its schema when it was written, so it has the type of its handle. */
export const recordsOf = <T>(f: Facts, type: TypedHandle<T>): readonly Kept<T>[] => (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...r, value: r.value as T }));

export interface Money { readonly value: number; readonly currency: string }
/** A sum without the crumbs that adding decimals leaves. */
export const rounded = (n: number): number => Math.round(n * 100) / 100 || 0;
export const sum = (ns: readonly number[]): number => rounded(ns.reduce((a, b) => a + b, 0));
export const inWords = (m: Money): string => `${m.value} ${m.currency}`;
/** What amounts come to: one number when they are in one currency, else one for each currency, because two currencies are never added. */
export const total = (amounts: readonly Money[]): number | Readonly<Record<string, number>> => {
  const currencies = [...new Set(amounts.map((m) => m.currency))];
  const of = (c: string): number => sum(amounts.filter((m) => m.currency === c).map((m) => m.value));
  return currencies.length > 1 ? Object.fromEntries(currencies.map((c) => [c, of(c)])) : sum(amounts.map((m) => m.value));
};
/** Names in a sentence: "a", "a and b", "a, b and c". */
export const listed = (names: readonly string[]): string => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
/** A figure for each thing by its id, or the figure alone when there is only one thing. */
export const forEachOne = <T>(things: readonly T[], idOf: (_t: T) => string, figure: (_t: T) => unknown): unknown => {
  const [only, ...more] = things;
  return only !== undefined && !more.length ? figure(only) : Object.fromEntries(things.map((t) => [idOf(t), figure(t)]));
};
/** The last month that has ended, as the books name a month. */
export const lastMonth = (today: string): string => new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);

/** The figures an activity works out, by the words its specification gives them. Null when the records cannot give one, and then nothing is said of it. */
export type Figures = Readonly<Record<string, unknown>>;
/** One line for each figure, and one for each thing a reader has to know about them. */
export const linesOf = (figures: Figures, notes: readonly string[] = []): string =>
  [...Object.entries(figures).filter(([, v]) => v !== null && v !== undefined).map(([what, v]) => `${what}: ${JSON.stringify(v)}`), ...notes].join("\n");
/** The exit check of an activity that only works figures out: it says them. */
export const saysFigures = (says: string, reads: readonly RecordHandle[], figures: (_f: Facts) => Figures, notes?: (_f: Facts) => readonly string[]): Check =>
  ({ says, reads: reads.map(placeOf), check: (f) => ({ ok: true, why: linesOf(figures(f), notes?.(f)) || "the records give no figure" }) });

/**
 * The guard that opens on records good enough to work from. `needs` are the types the activity cannot do without, and
 * `weighs` the others the guard looks at: it opens when there is no record of one, and stays shut on one that is not in
 * order. `lacking` says what is wrong with the records, each named by its type. One thing wrong closes the guard, unless
 * `opens` says that enough is left to work on.
 */
export const goodEnough = (g: { readonly says: string; readonly needs: readonly RecordHandle[]; readonly weighs?: readonly RecordHandle[]; readonly lacking: (_f: Facts) => readonly string[]; readonly opens?: (_f: Facts) => boolean }): Guard => {
  const none = (f: Facts) => g.needs.filter((t) => !f.records.get(placeOf(t))?.length);
  return {
    says: g.says, reads: [...g.needs, ...g.weighs ?? []].map(placeOf),
    lacks: (f) => { const gone = none(f); return gone.length ? `a record of ${listed(gone.map((t) => t.id))}` : g.lacking(f).join("; ") || g.says; },
    holds: (f) => !none(f).length && (g.opens ? g.opens(f) : !g.lacking(f).length),
  };
};

/** One record an activity asks for. The id is named after the record wanted and what it is about, never after who asks or the day. */
export interface Want { readonly id: string; readonly wants: string; readonly about: string; readonly basis: readonly string[] }
/** A request whose words a model writes: what it is shown, and what the words must hold as it stands in the records, so that code can see later when they no longer say it. */
export interface WordedWant extends Omit<Want, "about"> { readonly inputs: Brief["inputs"]; readonly holds: readonly string[] }
/** What a request is for and what it rests on. */
export const wantOf = (type: Handle, subject: string, basis: readonly string[]): Omit<Want, "about"> => ({ id: requestIdFor(type, subject), wants: type.id, basis });

/** What an activity asks for: the requests its records call for once they are good enough, and which open request has lost its ground. */
export interface Asks<W> {
  readonly from: string;
  readonly reads: readonly RecordHandle[];
  readonly mayRead?: readonly RecordHandle[];
  readonly ready: Guard;
  readonly wants: (_f: Facts) => readonly W[];
  /** Whether an open request is no longer needed. Left out, the activity takes nothing back, because only a person does. */
  readonly over?: (_r: Kept<Request>, _f: Facts) => boolean;
}
type AnyWant = Want | WordedWant;
const asked = (f: Facts, id: string): Kept<Request> | undefined => recordsOf(f, Request).find((r) => r.id === id);
/** The requests the activity raised that nobody has answered. An answered one stands as it is. */
export const openOf = (f: Facts, from: string): readonly Kept<Request>[] => recordsOf(f, Request).filter((r) => r.value.from === from && r.value.status === "requested");
const wanted = <W>(a: Asks<W>, f: Facts): readonly W[] => a.ready.holds(f) ? a.wants(f) : [];
const unasked = <W extends AnyWant>(a: Asks<W>, f: Facts): readonly W[] => wanted(a, f).filter((w) => !asked(f, w.id));
const over = <W>(a: Asks<W>, f: Facts): readonly Kept<Request>[] => openOf(f, a.from).filter((r) => a.over?.(r, f) ?? false);
const quotes = (text: string, part: string): boolean => text.toLowerCase().includes(part.toLowerCase());
const says = (r: Kept<Request>, w: AnyWant): boolean => JSON.stringify(r.value.basis ?? []) === JSON.stringify(w.basis) && ("holds" in w ? w.holds.every((part) => quotes(r.value.about, part)) : r.value.about === w.about);
/** Each request nobody has answered that no longer says what the records say. One another activity raised is that activity's to change. */
const outOfDate = <W extends AnyWant>(a: Asks<W>, f: Facts): readonly { readonly want: W; readonly was: Kept<Request> }[] =>
  wanted(a, f).flatMap((want) => { const was = openOf(f, a.from).find((r) => r.id === want.id); return was && !says(was, want) ? [{ want, was }] : []; });
const opened = (a: Asks<unknown>, w: Omit<Want, "about">, today: string) => ({ id: w.id, wants: w.wants, from: a.from, ...(w.basis.length ? { basis: w.basis } : {}), raised: today, status: "requested" });

/** The guard of an activity that asks: its records are good enough, or a request it raised has lost its ground and is taken back. */
export const opensToAsk = <W>(a: Asks<W>): Guard => ({ ...a.ready, holds: (f) => a.ready.holds(f) || over(a, f).length > 0 });
/** The exit check of an activity that asks: every request is there and says what the records say. Then it says the figures, which only good records give. */
export const askedAndSaid = <W extends AnyWant>(a: Asks<W>, figures: (_f: Facts) => Figures, notes?: (_f: Facts) => readonly string[]): Check => ({
  says: "each request that is needed is raised and up to date, and the figures are said",
  reads: [...a.reads, ...a.mayRead ?? [], Request].map(placeOf),
  check: (f) => {
    const left = [...unasked(a, f).map((w) => `${w.id} is not asked for yet`), ...outOfDate(a, f).map(({ was }) => `${was.id} no longer says what the records say`)];
    if (left.length) return { ok: false, why: left.join("; ") };
    return { ok: true, why: a.ready.holds(f) ? linesOf(figures(f), notes?.(f)) || "nothing has to be asked for" : "a request that is no longer needed is taken back" };
  },
});

const common = <W>(a: Asks<W>) => ({ reads: a.reads, mayRead: [...a.mayRead ?? [], Request] });
const takesBack = <W>(a: Asks<W>): Task => task.code.compute({
  title: "Take back each request that is no longer needed", act: modifyRaised(Request, ["status"]), ...common(a),
  compute: (f) => over(a, f).map((r) => ({ id: r.id, value: { ...r.value, status: "withdrawn" } })),
});
/** Tasks by the ids they run under, in the order they are given. `first` leaves room for tasks of the activity's own before them. */
const numbered = (from: string, first: number, tasks: readonly Task[]): Readonly<Record<string, Task>> => Object.fromEntries(tasks.map((t, i) => [taskId(from, first + i), t]));
/** The tasks of an activity whose requests code words: take back, ask, and bring up to date. */
export const asksInCode = (a: Asks<Want>, first = 1): Readonly<Record<string, Task>> => numbered(a.from, first, [
  ...(a.over ? [takesBack(a)] : []),
  task.code.compute({
    title: "Ask for each record that is needed", act: create(Request), ...common(a),
    compute: (f) => unasked(a, f).map((w) => ({ id: w.id, value: { ...opened(a, w, f.today), about: w.about } })),
  }),
  task.code.compute({
    title: "Bring each open request up to date", act: modifyRaised(Request, ["about", "basis"]), ...common(a),
    compute: (f) => outOfDate(a, f).map(({ want, was }) => ({ id: was.id, value: { ...was.value, about: want.about, basis: want.basis } })),
  }),
]);
/** The same tasks where a model writes what a request says. Code gives every other field, and refuses words that leave out what they must hold. */
export const asksInWords = (a: Asks<WordedWant>, prompts: { readonly ask: Prompt; readonly askAgain: Prompt }): Readonly<Record<string, Task>> => {
  const shown = (w: WordedWant): Brief["inputs"] => ({ ...w.inputs, "must be in the words, as written here": w.holds });
  const refuse = (draft: Rec, f: Facts): string | null => {
    const left = wanted(a, f).find((w) => w.id === draft.id)?.holds.filter((part) => !quotes(String(draft.value["about"]), part)) ?? [];
    return left.length ? `the words leave out ${left.map((part) => `"${part}"`).join(", ")}` : null;
  };
  return numbered(a.from, 1, [
    ...(a.over ? [takesBack(a)] : []),
    task.worker.generate({
      title: "Ask for each record that is needed", act: create(Request), ...common(a), fills: ["id", "about"], prompt: prompts.ask, refuse,
      each: (f) => unasked(a, f).map((w) => ({ about: w.id, fixed: opened(a, w, f.today), inputs: shown(w) })),
    }),
    task.worker.generate({
      title: "Bring each open request up to date", act: modifyRaised(Request, ["about", "basis"]), ...common(a), fills: ["id", "about"], prompt: prompts.askAgain, refuse,
      each: (f) => outOfDate(a, f).map(({ want, was }) => ({ about: want.id, fixed: { ...Struct.omit(was.value, ["about"]), basis: want.basis }, inputs: shown(want) })),
    }),
  ]);
};
