// The two things an Assets activity may do when it owns no record to write: ask the owner of a record for it, or put a
// choice to a person. The activity says what it wants written from what the business holds now, and this turns that into
// its tasks and its exit check:
//
//   - one task writes the record when it is not there yet;
//   - a second writes it again when what it rests on has changed, for as long as nobody has answered it;
//   - a record a person has answered stands as it is;
//   - a request another process raised first is joined, and its words stay that process's own;
//   - the options and reasons a person added to an open decision, and an option a person withdrew, stay when it is worded again.
//
// Code writes all of a request (EE-619). In a decision code settles everything but the words, and a model only words them.
// `mustSay` is what holds a model to the facts: words that leave one out are refused, and words that no longer hold one
// are out of date. `onlyWhile` is the other half: a phrase that stopped being so makes them out of date too. Used by the file of each such activity.
import { create, modify, modifyRaised, placeOf } from "../../engine/program/acts.ts";
import { type Brief, type Check, type Facts, type Guard, type Rec, type Task, task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { askedBy, correctRequest } from "../../records/request-join.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Json } from "../../records/validate.ts";

export type Value = { readonly [k: string]: Json };
/** One decision this activity wants there: the fields code settles, what the model is shown, and each fact its words must hold. */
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
/** Every piece of text in a value, one to a line. */
const textIn = (x: unknown): string => typeof x === "string" ? x : x !== null && typeof x === "object" ? Object.values(x).map(textIn).join("\n") : "";
const WORD = /[\p{L}\p{N}]/u;
/** Whether a text holds a phrase on its own, so "1500 USD" does not say "500 USD", and "5 lb" does not say "5 l". */
const says = (text: string, x: string): boolean => {
  for (let at = text.indexOf(x); at >= 0; at = text.indexOf(x, at + 1)) {
    const before = text.slice(0, at), after = text.slice(at + x.length);
    const runsOn = (WORD.test(x.slice(0, 1)) && /(?:[\p{L}\p{N}]-?|\d[.,])$/u.test(before)) || (WORD.test(x.slice(-1)) && /^(?:-?[\p{L}\p{N}]|[.,]\d)/u.test(after));
    if (!runsOn) return true;
  }
  return false;
};
/** What is wrong with its words today: each fact they leave out, and each phrase they hold that is no longer so. */
const untrue = (w: Wanted, text: string): readonly string[] => {
  const found = (x: string | RegExp, where: string): string | undefined => typeof x === "string" ? (where.includes(x) ? x : undefined) : x.exec(where)?.[0];
  return [
    ...w.mustSay.filter((x) => !says(text, x)).map((x) => `it does not say "${x}"`),
    ...(w.onlyWhile ?? []).flatMap((x) => { const said = found(x, text); return said !== undefined && !w.mustSay.some((y) => found(x, y) !== undefined) ? [`it says "${said}", which is not so`] : []; }),
  ];
};

/** How a record is kept: when it is open, which fields hold words, and which facts code writes again. */
type Kept = {
  readonly open: string; readonly worded: (_v: Value) => unknown; readonly moved: (_now: Value, _w: Wanted) => boolean;
};
const part = (type: RecordHandle, kept: Kept, x: Reads, make: (_brief: { readonly each: (_f: Facts) => readonly Brief[]; readonly refuse: (_d: Rec, _f: Facts) => string | null }, _new: boolean) => Task): Part => {
  const now = (f: Facts, w: Wanted): Value | undefined => there(f, type, w.id)?.value as Value | undefined;
  const isOpen = (v: Value | undefined): v is Value => v !== undefined && v["status"] === kept.open;
  const isLacking = (f: Facts, w: Wanted): boolean => now(f, w) === undefined;
  const isStale = (f: Facts, w: Wanted): boolean => { const v = now(f, w); return isOpen(v) && (kept.moved(v, w) || untrue(w, textIn(kept.worded(v))).length > 0); };
  const brief = (w: Wanted): Brief => ({ about: w.id, inputs: { ...w.shows, must_say: w.mustSay }, fixed: w.settled });
  const refuse = (d: Rec, f: Facts): string | null => {
    const w = x.wants(f).find((y) => y.id === d.id), wrong = w ? untrue(w, textIn(kept.worded(d.value as Value))) : [];
    return wrong.length ? `${d.id}: ${wrong.join(", and ")}` : null;
  };
  return {
    tasks: [
      make({ each: (f) => x.wants(f).filter((w) => isLacking(f, w)).map(brief), refuse }, true),
      make({ each: (f) => x.wants(f).filter((w) => isStale(f, w)).map(brief), refuse }, false),
    ],
    finished: (f) => x.wants(f).every((w) => !isLacking(f, w) && !isStale(f, w)),
  };
};

const processOf = (element: unknown): string => String(element).split(".").slice(0, 3).join(".");
const asAsked = (v: Value): Request => v as unknown as Request;
/** One request this activity wants there: the fields code settles, and its text, which code puts together too. */
export type Asked = { readonly id: string; readonly settled: Value; readonly about: string };
type Asks = Pick<Reads, "title" | "reads" | "mayRead" | "ids"> & { readonly wants: (_f: Facts) => readonly Asked[] };
/**
 * Asks for a record with a request, so that one function decides what goes in it. Its text is fixed phrases and what the
 * records say, so no model is asked (EE-619). A request another process raised keeps that one's words, and this one joins
 * it. One that another process joined holds its sources too.
 */
export const asking = ({ title, reads, mayRead, ids, wants }: Asks): Part => {
  const now = (f: Facts, w: Asked): Value | undefined => there(f, Request, w.id)?.value as Value | undefined;
  const isOpen = (v: Value | undefined): v is Value => v?.["status"] === "requested";
  const isTheirs = (v: Value, w: Asked): boolean => processOf(v["from"]) !== processOf(w.settled["from"]);
  const isLacking = (f: Facts, w: Asked): boolean => { const v = now(f, w); return v === undefined || (isOpen(v) && isTheirs(v, w) && v["wants"] === w.settled["wants"] && !askedBy(v, String(w.settled["from"]))); };
  const corrected = (v: Value, w: Asked): Value => correctRequest(asAsked(v), asAsked({ ...v, about: w.about, basis: w.settled["basis"] ?? [] })) as unknown as Value;
  const isStale = (f: Facts, w: Asked): boolean => { const v = now(f, w); return isOpen(v) && !isTheirs(v, w) && !same(corrected(v, w), v); };
  return {
    tasks: [
      task.code.compute({ title, reads, mayRead, act: create(Request, "id", { ids: [ids] }), compute: (f) => wants(f).filter((w) => isLacking(f, w)).map((w) => ({ id: w.id, value: { id: w.id, ...w.settled, about: w.about } })) }),
      task.code.compute({ title: `${title}, again, because what it rests on has changed`, reads, mayRead, act: { ...modifyRaised(Request, ["about", "basis"]), ids: [ids] },
        compute: (f) => wants(f).filter((w) => isStale(f, w)).map((w) => ({ id: w.id, value: { ...now(f, w), about: w.about, basis: w.settled["basis"] ?? [] } })) }),
    ],
    finished: (f) => wants(f).every((w) => !isLacking(f, w) && !isStale(f, w)),
  };
};
/** A text of whole sentences. A sentence that ends in a stop of its own gets no second one. */
export const sentences = (...xs: readonly (string | false | undefined)[]): string => xs.flatMap((x) => x ? [/[.?!]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`] : []).join(" ");
/** Things in a row, as a person writes them: one, two and three. */
export const row = (xs: readonly string[]): string => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
const listOf = (v: Value, k: string): readonly Value[] => Array.isArray(v[k]) ? v[k] as readonly Value[] : [];
const byPerson = (who: Json | undefined): boolean => (who as Value | undefined)?.["kind"] === "person";
const reasonsOfTheirs = (v: Value): readonly Value[] => listOf(v, "reasons").filter((r) => byPerson(r["given_by"]));
const candidatesOfTheirs = (v: Value): readonly Value[] => listOf(v, "candidates").filter((c) => byPerson(c["proposed_by"]));
const DECISIONS: Kept = {
  open: "open",
  worded: (v) => [listOf(v, "candidates").filter((c) => !candidatesOfTheirs(v).includes(c)), listOf(v, "reasons").filter((r) => !byPerson(r["given_by"]))],
  moved: (v, w) => ["question", "due"].some((k) => k in w.settled && !same(v[k], w.settled[k])),
};
/** That a person took an option off the table, which its new words do not undo. */
const withdrawal = (c: Value | undefined): Value => Object.fromEntries(Object.entries(c ?? {}).filter(([k]) => k.startsWith("withdrawn_")));
/** New words beside what a person put there. An id a person used is not given out again. */
const besideTheirs = (d: Rec, f: Facts): Rec => {
  const was = there(f, DecisionRecord, d.id)?.value as Value | undefined, next = d.value as Value;
  if (!was) return d;
  const candidates = candidatesOfTheirs(was), taken = new Set(candidates.map((c) => c["id"])), before = (c: Value): Value | undefined => listOf(was, "candidates").find((x) => x["id"] === c["id"]);
  return { id: d.id, value: { ...next, candidates: [...listOf(next, "candidates").filter((c) => !taken.has(c["id"])).map((c) => ({ ...c, ...withdrawal(before(c)) })), ...candidates], reasons: [...listOf(next, "reasons"), ...reasonsOfTheirs(was)] } };
};
/** What is wrong with the options a model gave, or null. Later work reads an answer by its id, so the ids are code's. An option that carries a change to a record is refused, because an answer would write it. */
const strayed = (v: Value, w: Wanted | undefined, ways: readonly string[]): string | null => {
  const got = listOf(v, "candidates"), may = w?.shows["may_cite"], ids = got.map((c) => String(c["id"])), cited = listOf(v, "reasons").flatMap((r) => listOf(r, "citations")).map((c) => String(c["ref"]));
  if (ids.toSorted().join() !== ways.toSorted().join()) return `the candidates have to be ${ways.join(", ")}, each once, and they are ${ids.join(", ") || "none"}`;
  const extra = got.flatMap((c) => Object.keys(c)).find((k) => !["id", "label", "why", "proposed_by"].includes(k));
  if (extra) return `a candidate holds only id, label, why and proposed_by, and one holds ${extra}`;
  if (got.some((c) => (c["proposed_by"] as Value | undefined)?.["kind"] !== "agent")) return "each candidate is proposed by an agent";
  // The record it is about is shown first. The decision about a purchase is known again by that citation.
  const [first] = Array.isArray(may) ? may : [];
  if (typeof first === "string" && !cited.includes(first)) return `no reason cites ${first}, which it is about`;
  const strange = cited.find((r) => !(Array.isArray(may) && may.includes(r)));
  return strange === undefined ? null : `${strange} is not a record that was shown`;
};
/** Puts a choice to a person, with one option for each of `ways`. It is done only once they have answered, put it off or withdrawn it. */
export const deciding = (x: Reads & { readonly ways: readonly string[] }): Part => {
  const p = part(DecisionRecord, DECISIONS, x, (b, isNew) => task.worker.generate({
    title: isNew ? x.title : `${x.title}, again, because what it rests on has changed`, reads: x.reads, mayRead: x.mayRead, fills: ["id", "candidates", "reasons"], prompt: { id: "decision-words", text: x.words }, ...b, ...(isNew ? {} : { finish: besideTheirs }),
    refuse: (d, f) => b.refuse(d, f) ?? strayed(d.value as Value, x.wants(f).find((w) => w.id === d.id), x.ways),
    act: isNew ? create(DecisionRecord, "id", { ids: [x.ids] }) : modify(DecisionRecord, ["candidates", "reasons", "question", "due"], { ids: [x.ids] }),
  }));
  return { ...p, finished: (f) => p.finished(f) && x.wants(f).every((w) => there(f, DecisionRecord, w.id)?.value["status"] !== "open") };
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
  says, reads: [...new Set(reads.map(placeOf))],
  check: (f) => parts.every((p) => p.finished(f)) ? { ok: true, why: says } : { ok: false, why: `not yet: ${says}` },
});
/** The parts' tasks under the activity's own number. */
export const tasksOf = (activity: string, ...parts: readonly Part[]): Readonly<Record<string, Task>> => Object.fromEntries(parts.flatMap((p) => p.tasks).map((t, n) => [`${activity}.N${n + 1}`, t]));
