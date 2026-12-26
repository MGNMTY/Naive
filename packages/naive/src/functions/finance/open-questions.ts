// How Finance's programs put a question to a person: code settles what is asked and what can be answered, a model words
// the reasons, and the question is brought up to date while it is open. Once a person has answered, it stands.
import { Schema } from "effect";
import { create, modify, type FieldOf } from "../../engine/program/acts.ts";
import { task, type Brief, type Facts, type Prompt, type Rec, type Task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { agrees, wrongWith, type Held } from "./figures-and-words.ts";
import type { Kept } from "./records-of-a-run.ts";

/** One question as it should stand now. */
export type Question = {
  readonly id: string;
  /** The question of the same matter that is there already, whatever its state. */
  readonly standing?: Kept<DecisionRecord>;
  /** Every field code settles. */
  readonly settled: Partial<DecisionRecord> & Pick<DecisionRecord, "question">;
  /** What code writes once, when the question is opened, such as who drafted it. */
  readonly opensWith?: Partial<DecisionRecord>;
  readonly inputs: Readonly<Record<string, unknown>>;
  /** What the model's words must say and may say, and the only files its reasons may cite. */
  readonly held: Held;
  readonly cites: readonly string[];
  /** What else is wrong with the words, that only this question knows. */
  readonly refuse?: (_d: DecisionRecord) => string | null;
};

const isDecision = Schema.is(DecisionRecord.view());
/** Everything the model said in a question, as one text. */
const wordsOf = (d: DecisionRecord): string => [...(d.candidates ?? []).flatMap((c) => [c.label, c.why ?? ""]), ...(d.reasons ?? []).map((r) => r.claim)].join("\n");
/** What is wrong with a question's words, or null. */
const faultOf = (q: Question, d: DecisionRecord): string | null => {
  const strange = (d.reasons ?? []).flatMap((r) => r.citations ?? []).filter((c) => !q.cites.includes(c.ref));
  if (!d.reasons?.length) return "it gives no reason";
  if (strange.length) return `a reason cites ${strange.map((c) => c.ref).join(" and ")}, and only ${q.cites.join(", ")} may be cited`;
  return wrongWith(wordsOf(d), q.held) ?? q.refuse?.(d) ?? null;
};
/** Whether an open question no longer says what the records say. */
const isStale = (q: Question): boolean => q.standing?.value.status === "open" && (!agrees(q.standing.value, q.settled) || faultOf(q, q.standing.value) !== null);

/** The questions nobody has been asked yet, or that are out of date, for an exit check. */
export const notPut = (questions: readonly Question[]): readonly string[] =>
  questions.flatMap((q) => (!q.standing ? [`${q.id} is not asked yet`] : isStale(q) ? [`${q.standing.id} does not say what the records say now`] : []));

type Asks = {
  readonly from: string;
  readonly title: string;
  /** How the ids of these questions begin, so no other process ever meets on one. */
  readonly ids: string;
  readonly reads: readonly RecordHandle[];
  readonly mayRead: readonly RecordHandle[];
  /** The fields the model words. */
  readonly words: readonly [FieldOf<DecisionRecord>, ...FieldOf<DecisionRecord>[]];
  /** The fields code settles that can change while the question is open. */
  readonly settles: readonly FieldOf<DecisionRecord>[];
  readonly prompts: { readonly open: Prompt; readonly again: Prompt };
  readonly questions: (_f: Facts) => readonly Question[];
  /** What code writes over the model's words, such as an id or which way a reason speaks. */
  readonly finish?: (_q: Question, _d: DecisionRecord, _f: Facts) => Partial<DecisionRecord>;
  /** Set where no figure in the words tells whether they still hold, so every run has an open question looked at again. */
  readonly always?: true;
};
/** The two tasks that keep an activity's questions: one opens each that is not there, one brings each open one up to date. */
export const questionTasks = (a: Asks): Readonly<Record<string, Task>> => {
  const drawn = (f: Facts, r: Rec): { readonly q: Question; readonly d: DecisionRecord } | null => {
    const q = a.questions(f).find((x) => (x.standing?.id ?? x.id) === r.id), d = r.value;
    return q && isDecision(d) ? { q, d } : null;
  };
  const common = {
    reads: a.reads, mayRead: [...a.mayRead, DecisionRecord], fills: ["id", ...a.words],
    refuse: (r: Rec, f: Facts): string | null => { const x = drawn(f, r); return x ? faultOf(x.q, { ...x.d, ...a.finish?.(x.q, x.d, f) }) : null; },
    finish: (r: Rec, f: Facts): Rec => { const x = drawn(f, r); return x && a.finish ? { ...r, value: { ...r.value, ...a.finish(x.q, x.d, f) } } : r; },
  };
  const again = (q: Question): readonly Brief[] => {
    if (q.standing?.value.status !== "open" || !(a.always || isStale(q))) return [];
    const kept = Object.entries(q.standing.value), isWord = (k: string): boolean => a.words.some((w) => w === k);
    return [{ about: q.standing.id, fixed: { ...Object.fromEntries(kept.filter(([k]) => !isWord(k))), ...q.settled, id: q.standing.id }, inputs: { ...q.inputs, "as it stands": Object.fromEntries(kept.filter(([k]) => isWord(k))) } }];
  };
  return {
    [`${a.from}.N1`]: task.worker.generate({ ...common, title: a.title, act: create(DecisionRecord, "id", { ids: [a.ids] }), prompt: a.prompts.open,
      each: (f) => a.questions(f).filter((q) => !q.standing).map((q) => ({ about: q.id, fixed: { ...q.opensWith, ...q.settled, id: q.id, status: "open" }, inputs: q.inputs })) }),
    [`${a.from}.N2`]: task.worker.generate({ ...common, title: `${a.title}, as it now stands`, act: modify(DecisionRecord, [a.words[0], ...a.words.slice(1), ...a.settles], { ids: [a.ids] }), prompt: a.prompts.again, each: (f) => a.questions(f).flatMap(again) }),
  };
};
