// How Finance's programs put a question to a person: code settles what is asked and what can be answered, a model words
// the reasons, and the question is brought up to date while it is open. Once a person has answered, it stands.
import { create, modify, type FieldOf, type TypedHandle } from "../../engine/program/acts.ts";
import { task, type Brief, type Facts, type GenerateTask, type Prompt, type Rec } from "../../engine/program/program.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { agrees, wrongWith, type Held } from "./figures-and-words.ts";
import { asRecord, kept, type Kept } from "./records-of-a-run.ts";

/** One question as it should stand now. */
export interface Question {
  readonly id: string;
  /** The question of the same matter that is there already under another id, whatever its state. */
  readonly standing?: Kept<DecisionRecord>;
  /** Every field code settles. */
  readonly settled: Partial<DecisionRecord>;
  /** What code writes once, when the question is opened, such as what it decides. */
  readonly opensWith?: Partial<DecisionRecord>;
  readonly inputs: Readonly<Record<string, unknown>>;
  /** What the model's words must say and may say. */
  readonly held: Held;
  /** The only files its reasons may cite, where that matters. */
  readonly cites?: readonly string[];
  /** What else is wrong with the words, that only this question knows. */
  readonly refuse?: (_d: DecisionRecord) => string | null;
}
/** What a question opens with where its record says that an agent drew it up. */
export const DRAWN_UP: Partial<DecisionRecord> = { provenance: { drafted_by: { kind: "agent" } } };
/** The questions an activity keeps. */
export interface Inquiry {
  /** How the ids of the questions it may touch begin, so no other process ever meets on one. */
  readonly ids: string | readonly [string, ...string[]];
  readonly reads: readonly TypedHandle<unknown>[];
  readonly mayRead?: readonly TypedHandle<unknown>[];
  /** The fields the model words. */
  readonly words: readonly [FieldOf<DecisionRecord>, ...FieldOf<DecisionRecord>[]];
  /** The fields code settles that can change while the question is open. */
  readonly settles?: readonly FieldOf<DecisionRecord>[];
  readonly questions: (_f: Facts) => readonly Question[];
  /** What of the words is code's to write, such as the label of a choice, put in before the record is held against its schema. */
  readonly fill?: (_said: Rec["value"], _f: Facts) => Partial<DecisionRecord>;
  /** What code writes over the model's words, such as an id or which way a reason speaks. A field given as undefined is left out. */
  readonly finish?: (_q: Question, _d: DecisionRecord, _f: Facts) => Partial<DecisionRecord>;
  /** Set where no figure in the words tells whether they still hold, so every run has an open question looked at again. */
  readonly always?: true;
}

/** Whether a person can still answer a question, so that it may be brought up to date. */
export const isOpen = (d: Kept<DecisionRecord> | undefined): d is Kept<DecisionRecord> => d?.value.status === "open";
const standingOf = (f: Facts, q: Question): Kept<DecisionRecord> | undefined => q.standing ?? kept(f, DecisionRecord).find((d) => d.id === q.id);
/** Everything the model said in a question, as one text. */
const wordsOf = (a: Inquiry, d: DecisionRecord): string => {
  const words = (field: FieldOf<DecisionRecord>, said: readonly string[]): readonly string[] => a.words.includes(field) ? said : [];
  return [...words("question", [d.question]), ...words("candidates", (d.candidates ?? []).flatMap((c) => [c.label, c.why ?? ""])), ...words("reasons", (d.reasons ?? []).map((r) => r.claim))].join("\n");
};
/** What is wrong with a question's words, or null. */
const faultOf = (a: Inquiry, q: Question, d: DecisionRecord, held = q.held): string | null => {
  const { cites } = q, strange = cites ? (d.reasons ?? []).flatMap((r) => r.citations ?? []).filter((c) => !cites.includes(c.ref)) : [];
  if (!d.reasons?.length) return "it gives no reason";
  if (strange.length) return `a reason cites ${strange.map((c) => c.ref).join(" and ")}, and only ${cites?.join(", ")} may be cited`;
  return wrongWith(wordsOf(a, d), held) ?? q.refuse?.(d) ?? null;
};
/**
 * What new words are held to. Others may add to a question later, so figures of theirs do not put it out of date. What a
 * model writes may still hold only figures it was shown, or that stand in the question already.
 */
const heldNow = (a: Inquiry, q: Question, standing: DecisionRecord | undefined): Held => {
  const { grows, ...held } = q.held;
  return grows ? { ...held, shows: [q.inputs, q.settled, standing ? wordsOf(a, standing) : ""] } : held;
};
const isStale = (a: Inquiry, q: Question, d: DecisionRecord): boolean => d.status === "open" && (!agrees(d, q.settled) || faultOf(a, q, d) !== null);

/** The questions nobody has been asked yet, or that are out of date, for an exit check. */
export const notPut = (f: Facts, a: Inquiry): readonly string[] => a.questions(f).flatMap((q) => {
  const d = standingOf(f, q);
  return !d ? [`the question ${q.id} is not asked yet`] : isStale(a, q, d.value) ? [`the question ${d.id} is out of date`] : [];
});

const without = (value: object, gone: (_field: string, _v: unknown) => boolean): Readonly<Record<string, unknown>> => Object.fromEntries(Object.entries(value).filter(([k, v]) => !gone(k, v)));
/** What every task of an activity's questions shares: what it reads, what the model fills in, and how its words are finished and refused. */
const common = (a: Inquiry, prompt: Prompt) => {
  const drawn = (f: Facts, r: Rec): { readonly q: Question; readonly d: DecisionRecord } | null => {
    const q = a.questions(f).find((x) => (standingOf(f, x)?.id ?? x.id) === r.id), d = asRecord(DecisionRecord, r.value);
    return q && d ? { q, d } : null;
  };
  const finished = (f: Facts, given: Rec): Rec => { const r = a.fill ? { ...given, value: { ...given.value, ...a.fill(given.value, f) } } : given, x = drawn(f, r); return x && a.finish ? { ...r, value: without({ ...r.value, ...a.finish(x.q, x.d, f) }, (_k, v) => v === undefined) } : r; };
  return {
    reads: a.reads, mayRead: [...a.mayRead ?? [], ...[...a.reads, ...a.mayRead ?? []].some((t) => t.id === DecisionRecord.id) ? [] : [DecisionRecord]], fills: ["id", ...a.words], prompt,
    refuse: (r: Rec, f: Facts): string | null => { const x = drawn(f, finished(f, r)); return x ? faultOf(a, x.q, x.d, heldNow(a, x.q, standingOf(f, x.q)?.value)) : `${r.id} is no question to ask now, or no decision record`; },
    finish: (r: Rec, f: Facts): Rec => finished(f, r),
  };
};
const idsOf = ({ ids }: Inquiry): { readonly ids: readonly [string, ...string[]] } => ({ ids: typeof ids === "string" ? [ids] : ids });
/** A model words each question nobody has been asked yet. */
export const ask = (a: Inquiry, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: create(DecisionRecord, "id", idsOf(a)), ...common(a, prompt),
  each: (f): readonly Brief[] => a.questions(f).filter((q) => !standingOf(f, q)).map((q) => ({ about: q.id, fixed: { ...q.opensWith, ...q.settled, id: q.id, status: "open" }, inputs: q.inputs })),
});
/** A model words each open question again once the records it rests on have moved. */
export const askAgain = (a: Inquiry, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: modify(DecisionRecord, [a.words[0], ...a.words.slice(1), ...a.settles ?? []], { ...idsOf(a), while: { field: "status", is: ["open"] } }), ...common(a, prompt),
  each: (f): readonly Brief[] => a.questions(f).flatMap((q) => {
    const d = standingOf(f, q), isWord = (k: string): boolean => a.words.some((w) => w === k);
    if (!isOpen(d) || !(a.always || isStale(a, q, d.value))) return [];
    return [{ about: d.id, fixed: { ...without(d.value, isWord), ...q.settled, id: d.id }, inputs: { ...q.inputs, standing: without(d.value, (k) => !isWord(k)) } }];
  }),
});
