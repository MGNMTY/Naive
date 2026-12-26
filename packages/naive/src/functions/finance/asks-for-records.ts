// How a Finance activity asks another owner for a record. The activity says what it wants and what about, worked out from
// the records each time it runs, and this file decides what that comes to: a request nobody has raised is raised, one its
// own process raised and nobody has answered is brought up to date, and an answered one is never touched. Something new
// that an answered request does not say is asked for beside it. Internal controls (9.8) and Taxes (9.9) both use it.
import { create, modifyRaised, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { requestIdFor } from "../../engine/program/import.ts";
import { task, type Check, type ComputeTask, type Facts, type GenerateTask, type Guard, type Prompt, type Rec } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { validateValue } from "../../records/validate.ts";

type Handles = readonly TypedHandle<unknown>[];

/** Each value is held against its schema once, because a rule reads the same records many times in one run. */
const checked = new WeakMap<object, boolean>();
const fits = <T>(type: TypedHandle<T>, value: Rec["value"]): value is Rec["value"] & T => {
  const known = checked.get(value) ?? validateValue(type.schema, value).status === 0;
  checked.set(value, known);
  return known;
};
const all = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
/** A value as its record type has it, or null when its schema refuses it. */
export const asRecord = <T>(type: TypedHandle<T>, value: Rec["value"]): T | null => fits(type, value) ? value : null;
/** The records of a type as their schema has them. One the schema refuses is not among them, and `entry` stays shut on it. */
export const kept = <T>(f: Facts, type: TypedHandle<T>): readonly T[] => all(f, type).flatMap(({ value }) => fits(type, value) ? [value] : []);
export const todayOf = (f: Facts): string => f.today.slice(0, 10);

/** What an activity still lacks: a type it cannot do without that has no record, and a record its schema refuses. */
const unread = (f: Facts, needs: Handles, mayRead: Handles): readonly string[] => [
  ...needs.filter((t) => !all(f, t).length).map((t) => `a record of type ${t.id}`),
  ...[...needs, ...mayRead].flatMap((t) => all(f, t).filter((r) => !fits(t, r.value)).map((r) => `a mended ${t.id} ${r.id}, which its schema refuses`)),
];

/** What a run says: each figure on a line of its own, as its words and its value as JSON. One nobody can know is null and is left out. */
export const say = (figures: Readonly<Record<string, unknown>>): string =>
  Object.entries(figures).filter(([, v]) => v !== null && v !== undefined).map(([what, v]) => `${what}: ${JSON.stringify(v)}`).join("\n") || "there is nothing left to do";
/** A record with these fields left out. */
export const without = (value: object, fields: readonly string[]): Readonly<Record<string, unknown>> => Object.fromEntries(Object.entries(value).filter(([k]) => !fields.includes(k)));
/** Rounded to the hundredth, so a sum of cents shows no stray digits. */
export const cents = (n: number): number => Math.round(n * 100) / 100 + 0;
/** The day `n` months after a day. A month too short for it gives its last day, so a month after 31 January is 28 February. */
export const addMonths = (day: string, n: number): string => {
  const [y = 0, m = 1, d = 1] = day.slice(0, 10).split("-").map(Number), last = new Date(Date.UTC(y, m + n, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d, last.getUTCDate()))).toISOString().slice(0, 10);
};
/** A sentence a record holds, without the full stop it may end in, to stand inside another sentence. */
export const plain = (text: string): string => text.trim().replace(/\.+$/, "");
/** What was left out and why, or nothing. */
export const leftOut = (what: readonly string[], why: string): readonly string[] => what.length ? [`${what.join(", ")}: ${why}`] : [];

/** Something an answered request may not say yet: the words that would say it, and the word a second request for it is named with. */
export interface News { readonly word: string; readonly says: string }
/** What of these an answered request does not say, by its word. */
export const unsaid = (news: readonly News[]) => (answered: Request): string | undefined => news.find((n) => !says(answered.about, n.says))?.word;
/** What a model puts into words: what it is shown, what it has to say as it is, and what it may not say. */
export interface Words {
  readonly shows: Readonly<Record<string, unknown>>;
  readonly must: readonly string[];
  readonly never?: readonly string[];
  /** The most that all the amounts a model proposes itself may come to. Unset, it may write no number it was not shown. */
  readonly proposes?: number;
  /** The words turn on something code cannot compare, so while the request is open the model reads it again in each run. */
  readonly reread?: true;
  /** The model may find nothing to ask for. Once a request is answered it is asked whether there is another, named with this word. */
  readonly another?: string;
}
/** A record another owner is asked for. `of` is the first record it rests on, as `type/id`, which tells its requests from another thing's. */
export interface Want {
  readonly type: RecordHandle;
  readonly subject: string;
  readonly of: string;
  readonly basis: readonly string[];
  readonly about: string | Words;
  /** The words of a request beside an answered one, where they are not the same. */
  readonly beside?: string;
  /** What is new since a request was answered, as the word a request beside it is named with. Nothing new, and the answer stands. */
  readonly news?: (_answered: Request) => string | undefined;
}
/** What an activity makes of the records: what it asks for, what it cannot settle yet, and its figures. */
export interface Findings {
  readonly wants: readonly Want[];
  readonly lacks: readonly string[];
  readonly figures: Readonly<Record<string, unknown>>;
  /** Something is settled although nothing is asked for: a figure, or a choice put to a person. */
  readonly ready?: boolean;
  /** What was left out of a result that stands without it. */
  readonly notes?: readonly string[];
}
/**
 * One activity that asks. `needs` are the types it cannot do without. It can do without a record of the types in `awaits`,
 * but one that is there and says too little holds it up, so it waits for them. It never waits for those in `mayRead`.
 */
export interface Asker { readonly from: string; readonly needs: Handles; readonly awaits?: Handles; readonly mayRead?: Handles; readonly find: (_f: Facts) => Findings }
/** The types an activity reads and can do without. */
export const spared = (a: Asker): Handles => [...a.awaits ?? [], ...a.mayRead ?? []];

const numbers = (text: string): readonly number[] => (text.replace(/(?<=\d),(?=\d{3})/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
/** Whether a text says these words as they stand, and not inside a longer word or number, or behind a minus sign. */
export const says = (text: string, part: string): boolean =>
  new RegExp(`(?<![\\w.-])${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w|[.,]\\d)`, "i").test(text);
/** What is wrong with a model's words, or null. A number it was never shown is one it made up. */
export const wrongWords = (text: string, w: Pick<Words, "shows" | "must" | "never" | "proposes">): string | null => {
  const missing = w.must.find((m) => !says(text, m)), gone = w.never?.find((n) => says(text, n));
  if (missing !== undefined) return `it has to say ${JSON.stringify(missing)}, word for word`;
  if (gone !== undefined) return `it may not say ${JSON.stringify(gone)}, because that no longer holds`;
  const shown = new Set(numbers(JSON.stringify([w.shows, w.must]))), own = [...new Set(numbers(text))].filter((n) => !shown.has(n));
  if (w.proposes !== undefined) return own.reduce((a, b) => a + b, 0) <= w.proposes ? null : `the amounts it proposes come to more than ${w.proposes}`;
  return own.length ? `${own.join(" and ")} is in none of the records shown, so leave it out` : null;
};

type Worded = Want & { readonly about: Words };
const isWorded = (w: Want): w is Worded => typeof w.about !== "string";
/** Where one want stands: nobody was asked, a request of this process waits, or there is nothing to write. */
type Standing = { readonly at: "to raise"; readonly id: string; readonly before: readonly string[] } | { readonly at: "open"; readonly request: Request } | { readonly at: "settled" };
const processOf = (element: string): string => element.split(".").slice(0, 3).join(".");
const baseOf = (w: Want): string => requestIdFor(w.type, w.subject);
const standing = (f: Facts, a: Asker, wants: readonly Want[], w: Want): Standing => {
  const base = baseOf(w), others = wants.map(baseOf).filter((b) => b.length > base.length && b.startsWith(`${base}-`));
  const ours = kept(f, Request).filter((r) => r.wants === w.type.id && (r.id === base
    || (r.id.startsWith(`${base}-`) && r.basis?.includes(w.of) && !others.some((b) => r.id === b || r.id.startsWith(`${b}-`)))));
  if (!ours.length) return { at: "to raise", id: base, before: [] };
  const open = ours.find((r) => r.status === "requested");
  if (open) return processOf(open.from) === processOf(a.from) ? { at: "open", request: open } : { at: "settled" };
  const last = ours.toSorted((x, y) => (x.raised ?? "").localeCompare(y.raised ?? "") || x.id.length - y.id.length).at(-1);
  const news = isWorded(w) && w.about.another ? w.about.another : last && w.news?.(last);
  if (!news) return { at: "settled" };
  const taken = new Set(ours.map((r) => r.id)), named = requestIdFor(w.type, `${w.subject}-${news}`);
  let id = named;
  for (let n = 2; taken.has(id); n++) id = `${named}-${n}`;
  return { at: "to raise", id, before: ours.map((r) => r.about) };
};
const sameBasis = (r: Request, w: Want): boolean => JSON.stringify(r.basis ?? []) === JSON.stringify(w.basis);
/** The words code gives a request with this id. */
const wordsFor = (w: Want, id: string): string => id !== baseOf(w) && w.beside !== undefined ? w.beside : typeof w.about === "string" ? w.about : "";
/** Whether an open request says what it should. */
const holds = (r: Request, w: Want): boolean => sameBasis(r, w) && (isWorded(w) ? wrongWords(r.about, w.about) === null : r.about === wordsFor(w, r.id));

const newRequest = (f: Facts, a: Asker, w: Want, id: string) => ({ id, wants: w.type.id, from: a.from, basis: [...w.basis], raised: todayOf(f), status: "requested" as const });
const readsOf = (a: Asker) => ({ reads: a.needs, mayRead: [...spared(a), ...[...a.needs, ...spared(a)].some((t) => t.id === Request.id) ? [] : [Request]] });

/** Code raises each request nobody has raised yet. */
export const raise = (a: Asker, title: string): ComputeTask => task.code.compute({
  title, act: create(Request), ...readsOf(a),
  compute: (f) => { const { wants } = a.find(f); return wants.flatMap((w) => { const s = standing(f, a, wants, w); return s.at === "to raise" && !isWorded(w) ? [{ id: s.id, value: { ...newRequest(f, a, w, s.id), about: wordsFor(w, s.id) } }] : []; }); },
});
/** Code brings each open request of its own up to date. */
export const update = (a: Asker, title: string): ComputeTask => task.code.compute({
  title, act: modifyRaised(Request, ["about", "basis"]), ...readsOf(a),
  compute: (f) => { const { wants } = a.find(f); return wants.flatMap((w) => { const s = standing(f, a, wants, w); return s.at === "open" && !isWorded(w) && !holds(s.request, w) ? [{ id: s.request.id, value: { ...s.request, about: wordsFor(w, s.request.id), basis: [...w.basis] } }] : []; }); },
});

interface Asked { readonly id: string; readonly want: Worded; readonly request?: Request; readonly before?: readonly string[] }
const toDraft = (f: Facts, a: Asker): readonly Asked[] => { const { wants } = a.find(f); return wants.flatMap((want) => { const s = standing(f, a, wants, want); return s.at === "to raise" && isWorded(want) ? [{ id: s.id, want, before: s.before }] : []; }); };
const toRedraft = (f: Facts, a: Asker): readonly Asked[] => { const { wants } = a.find(f); return wants.flatMap((want) => { const s = standing(f, a, wants, want); return s.at === "open" && isWorded(want) && (want.about.reread || !holds(s.request, want)) ? [{ id: s.request.id, want, request: s.request }] : []; }); };
const refuseBy = (toWrite: (_f: Facts, _a: Asker) => readonly Asked[], a: Asker) => (d: Rec, f: Facts): string | null => {
  const asked = toWrite(f, a).find((x) => x.id === d.id);
  return asked ? wrongWords(String(d.value["about"] ?? ""), asked.want.about) : `${d.id} is not a request to write`;
};
const shownFor = (w: Worded) => ({ ...w.about.shows, must_say: w.about.must, ...(w.about.never?.length ? { must_not_say: w.about.never } : {}) });
/** A model words each request for a record of this type that nobody has raised yet. It is shown what was asked for and answered before. */
export const draft = (a: Asker, type: RecordHandle, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: create(Request), ...readsOf(a), fills: ["id", "about"], prompt, refuse: refuseBy(toDraft, a),
  each: (f) => toDraft(f, a).filter((x) => x.want.type.id === type.id).map(({ id, want, before = [] }) => ({ about: id, inputs: { ...shownFor(want), ...(before.length ? { asked_before: before } : {}) }, fixed: newRequest(f, a, want, id) })),
});
/** A model words an open request again once it no longer holds. It is shown the words that stand, and an empty answer keeps them. */
export const redraft = (a: Asker, type: RecordHandle, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: modifyRaised(Request, ["about", "basis"]), ...readsOf(a), fills: ["id", "about"], prompt, refuse: refuseBy(toRedraft, a),
  each: (f) => toRedraft(f, a).filter((x) => x.want.type.id === type.id).map(({ id, want, request }) => ({ about: id, inputs: { ...shownFor(want), standing: request?.about }, fixed: { ...without(request ?? {}, ["about"]), basis: [...want.basis] } })),
});

/** The entry guard: every type it needs is there and readable, and something can be settled. What cannot is named. */
export const entry = (a: Asker, words: string): Guard => {
  const lacks = (f: Facts): readonly string[] => {
    const gone = unread(f, a.needs, spared(a));
    if (gone.length) return gone;
    const found = a.find(f);
    return found.wants.length || found.ready ? [] : found.lacks;
  };
  return { says: words, reads: [...a.needs, ...a.awaits ?? []].map(placeOf), lacks: (f) => lacks(f).join(", and "), holds: (f) => !lacks(f).length };
};
/** The check of an activity that only works out figures: it says them, and is graded lower by what had to be left out. */
export const said = (a: Asker, words: string): Check => ({
  says: words, reads: [...a.needs, ...spared(a)].map(placeOf),
  check: (f) => {
    const { lacks, figures, notes = [] } = a.find(f), lowers = [...lacks.map((l) => `it still lacks ${l}`), ...notes].join("; ");
    return { ok: true, why: say(figures), ...(lowers ? { lowers } : {}) };
  },
});
/** The exit check of an activity that asks: each want is asked for in words that hold, and its figures are said. */
export const settled = (a: Asker, words: string): Check => ({
  says: words, reads: [...new Set([...a.needs, ...spared(a), Request].map(placeOf))],
  check: (f) => {
    const { wants } = a.find(f), wrong = wants.flatMap((w) => {
      const s = standing(f, a, wants, w);
      if (s.at === "to raise") return isWorded(w) && w.about.another && !f.undrafted?.size ? [] : [`${s.id} is not raised`];
      return s.at === "open" && !holds(s.request, w) ? [`${s.request.id} is not up to date`] : [];
    });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : said(a, words).check(f);
  },
});
