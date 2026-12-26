// What a worker drafts here (a reason, a choice, what a request asks for) has to rest on the records as they stand. Code
// never judges the wording. It asks whether the words carry what they were drafted from: the names, days and plans of the
// records that count today, and a citation of each. One test does three jobs. It sends a draft back that leaves something
// out, it finds an open question that a changed record has made out of date, and it is the exit check. Where a record says
// nothing, the prompt gives the words to use for that, so code can tell that they were said.
//
// A change that the words cannot show is not seen: a description nobody quotes, or a name that was taken off a list.
import { filesOf, placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import type { DecisionRecord } from "../../../records/types/decision-record.record.ts";

/** The agent that performs the work of this function, as a decision names who drafted it. */
export const AGENT = { kind: "agent" as const, id: "marketing-and-sales-agent" };
export const DRAFTED: DecisionRecord["provenance"] = { drafted_by: AGENT };

/** The records of a type as their own type says they are. A record kept without its id gets the one it is found by. Pure. */
export const recordsOf = <T extends object>(f: Facts, type: TypedHandle<T>): readonly (T & { readonly id: string })[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...(r.value as T), id: r.id }));
/** A draft as its type says it is. The runner has held it to the schema before any rule here reads it. Pure. */
export const drafted = <T extends object>(_of: TypedHandle<T>, r: Rec): T & { readonly id: string } => ({ ...(r.value as T), id: r.id });
/** The file a record is kept in, as a reason or a choice cites it. Pure. */
export const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);

/** An activity that can always be done, because what it says when a record is missing is part of its work. */
export const always: Guard = { says: "it can be done with whatever is on record", reads: [], holds: () => true };
/** A guard over records named by their handles. */
export const guard = (says: string, reads: readonly RecordHandle[], holds: Guard["holds"]): Guard => ({ says, reads: reads.map(placeOf), holds });
/** A check that passes when `wrong` finds nothing, and names all it finds. */
export const nothingWrong = (says: string, reads: readonly RecordHandle[], wrong: (_f: Facts) => readonly string[]): Check =>
  ({ says, reads: reads.map(placeOf), check: (f) => { const w = wrong(f); return w.length ? { ok: false, why: w.join("; ") } : { ok: true, why: says }; } });

const plain = (s: string): string => s.toLowerCase().replace(/\s+/g, " ").trim();
/** Whether a text says these words, whatever their capitals, spaces or closing stop. Words that say nothing are not said. Pure. */
export const says = (text: string | undefined, words: string | undefined): boolean => { const w = plain(words ?? "").replace(/[.]+$/, ""); return w !== "" && plain(text ?? "").includes(w); };
/** Whether a text has this name or number by itself, and not inside a longer one. `12,000` is the number 12000. Pure. */
export const names = (text: string | undefined, it: string | number): boolean => {
  const whole = (text ?? "").replace(/(?<=\d),(?=\d{3}(?!\d))/g, ""), escaped = String(it).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z0-9-]|\\d[.])${escaped}(?![A-Za-z0-9-]|[.]\\d)`).test(whole);
};
const CURRENCIES: ReadonlySet<string> = new Set(Intl.supportedValuesOf("currency"));
/** Whether a unit is a currency, by its ISO 4217 code. Pure. */
export const isCurrency = (unit: string | undefined): unit is string => unit !== undefined && CURRENCIES.has(unit);
/** The sums of money a text puts in figures, such as USD 12,000. Pure. */
export const moneyIn = (text: string): readonly { readonly currency: string; readonly amount: number }[] =>
  [...text.replace(/(?<=\d),(?=\d{3})/g, "").matchAll(/\b([A-Z]{3}) ?(\d+(?:[.]\d+)?)/g)].flatMap((m) => isCurrency(m[1]) ? [{ currency: m[1], amount: Number(m[2]) }] : []);
/** Whether two lists hold the same things, in whatever order. Pure. */
export const sameSet = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));

/** Everything found wrong, as one reason, or null. Pure. */
export const firstOf = (wrong: readonly (string | null | false | undefined)[]): string | null => wrong.filter((w): w is string => typeof w === "string").join("; ") || null;

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
/** The reasons that cite one record. Pure. */
export const citing = (d: Pick<DecisionRecord, "reasons">, ref: string): readonly Reason[] => (d.reasons ?? []).filter((r) => r.citations?.some((c) => c.ref === ref));
/** What is wrong with what the reasons cite: each record that counts is cited, and none that does not. `free` is a reason that may cite nothing, because it says that a record is not there. Pure. */
export const miscited = (d: Pick<DecisionRecord, "reasons">, counts: readonly string[], free: (_claim: string) => boolean = () => false): string | null => {
  const cited = (d.reasons ?? []).flatMap((r) => r.citations ?? []).map((c) => c.ref);
  const left = counts.filter((c) => !cited.includes(c)), stray = [...new Set(cited.filter((c) => !counts.includes(c)))], bare = (d.reasons ?? []).filter((r) => !r.citations?.length && !free(r.claim));
  return firstOf([left.length > 0 && `no reason cites ${left.join(", ")}`, stray.length > 0 && `a reason cites ${stray.join(", ")}, which does not count here`, bare.length > 0 && `the reason "${bare[0]?.claim}" cites no record`]);
};

type Candidate = NonNullable<DecisionRecord["candidates"]>[number];
/** A choice a person put on the table or took off it is theirs, so no check here reads it and no draft changes it. Pure. */
const isTheirs = (c: Candidate): boolean => c.proposed_by.kind === "person" || c.withdrawn_by !== undefined;
/** The choices an agent drafted that nobody took off the table. Pure. */
export const ours = (d: Pick<DecisionRecord, "candidates">): readonly Candidate[] => (d.candidates ?? []).filter((c) => !isTheirs(c));
/** The drafted choices as they are written: code says who proposed them, and keeps the ones a person put there or took off. Pure. */
export const asCandidates = (d: Pick<DecisionRecord, "candidates">, was: Pick<DecisionRecord, "candidates"> | undefined, evidenceOf?: (_c: Candidate) => readonly string[]): Candidate[] => {
  const theirs = (was?.candidates ?? []).filter(isTheirs);
  return [...ours(d).filter((c) => !theirs.some((t) => t.id === c.id)).map((c) => ({ ...c, proposed_by: AGENT, ...(evidenceOf ? { evidence: [...evidenceOf(c)] } : {}) })), ...theirs];
};
/** What is wrong with a set of choices as such, or null. Pure. */
export const tooFew = (d: Pick<DecisionRecord, "candidates">): string | null => {
  const mine = ours(d);
  return firstOf([(d.candidates ?? []).length < 2 && "there are fewer than two choices", new Set(mine.map((c) => c.id)).size < mine.length && "two choices have one id", mine.some((c) => !c.why) && "a choice does not say why"]);
};
/** The choice a person made, when it is one of the candidates: they answer with its id or with its words. Pure. */
export const chosen = (d: DecisionRecord): Candidate | undefined => d.candidates?.find((c) => c.id === d.answer || c.label === d.answer);
/** The one choice a draft adds to a decision that is settled, or null when it adds none or several. Pure. */
export const added = (d: DecisionRecord, was: DecisionRecord): Candidate | null => {
  const more = ours(d).filter((c) => !was.candidates?.some((x) => x.id === c.id && x.label === c.label));
  return more.length === 1 ? more[0] ?? null : null;
};
/** Whether a choice may be added under this id: nothing stands under it but the wording that waits for a person now. A second change of one day waits for the next. Pure. */
export const isFree = (d: Pick<DecisionRecord, "candidates" | "proposed">, id: string): boolean => d.proposed?.answer === id || !d.candidates?.some((c) => c.id === id);
/** Why a new wording is not of the same measure as the old one, by the name it begins with, or null. Pure. */
export const otherMeasure = (was: string, now: string): string | null => { const name = was.includes(":") ? was.slice(0, was.indexOf(":")) : ""; return name && !now.startsWith(`${name}:`) ? `it does not begin with "${name}:", the measure a person chose` : null; };
/** A settled decision with one more choice on it, which waits for a person beside the one they made. Pure. */
export const withChoiceBeside = (was: DecisionRecord, c: Candidate, id: string, evidence: readonly string[]): Pick<DecisionRecord, "candidates" | "proposed"> => ({
  candidates: [...(was.candidates ?? []).filter((x) => x.id !== id), { id, label: c.label, ...(c.why ? { why: c.why } : {}), proposed_by: AGENT, evidence: [...evidence] }],
  proposed: { answer: id, drafted_by: AGENT },
});

/** The records of a series, first to last: the one with the plain id, then `-2`, `-3` and on. Pure. */
export const seriesOf = <T extends { readonly id: string }>(all: readonly T[], base: string): readonly T[] => {
  const nth = (id: string): number => id === base ? 1 : id.startsWith(`${base}-`) && /^\d{1,3}$/.test(id.slice(base.length + 1)) ? Number(id.slice(base.length + 1)) : 0;
  return all.filter((r) => nth(r.id) > 0).toSorted((a, b) => nth(a.id) - nth(b.id));
};
/** The next id of a series: the plain one when there is none yet. Pure. */
export const nextOf = (series: readonly { readonly id: string }[], base: string): string => {
  const last = series.at(-1)?.id;
  return last === undefined ? base : `${base}-${last === base ? 2 : Number(last.slice(base.length + 1)) + 1}`;
};

/** The requests for one thing, first to last: the one with the plain id, then each with the day it was raised at the end. Pure. */
export const requestsFor = <T extends { readonly id: string }>(all: readonly T[], base: string): readonly T[] =>
  all.filter((r) => r.id === base || (r.id.startsWith(`${base}-`) && /^\d{4}-\d\d-\d\d$/.test(r.id.slice(base.length + 1)))).toSorted((a, b) => (a.id < b.id ? -1 : 1));
/** The id of the next request for it, or null when one was raised today already, so another waits for the next day. Pure. */
export const nextRequestFor = (series: readonly { readonly id: string }[], base: string, today: string): string | null => {
  const id = series.length ? `${base}-${today}` : base;
  return series.some((r) => r.id === id) ? null : id;
};
