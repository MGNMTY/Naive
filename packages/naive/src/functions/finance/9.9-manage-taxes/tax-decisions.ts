// How Taxes puts a choice to a person as a decision record. Code settles what may be chosen, what each option comes to and
// by when, and a model puts it into words. An open question is brought up to date when the records move, and an answered
// one is never touched.
import type { Check, Facts } from "../../../engine/program/program.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { looksAt, said, type Finder } from "../findings.ts";
import { notPut, type Inquiry, type Question } from "../open-questions.ts";
import { placeOf } from "../../../engine/program/acts.ts";

/** An option code offers. The model words it and may add none. */
export interface Option { readonly id: string; readonly means: string }
/** One question for a person: what code settles about it, the options, what the model is shown, what it may cite and what it has to say as it is. */
export interface Choice {
  readonly id: string;
  readonly settled: Partial<Pick<DecisionRecord, "question" | "due" | "outcomes">>;
  readonly options: readonly Option[];
  readonly shows: Readonly<Record<string, unknown>>;
  readonly refs: readonly string[];
  readonly must: readonly string[];
}
const AGENT = { kind: "agent", id: "finance-agent" } as const;
/** What is wrong with a choice as it is worded, or null: an option left out or added, a reason that cites nothing, or a day or an outcome code no longer gives. */
const faultOf = ({ options, settled }: Choice) => (d: DecisionRecord): string | null => {
  const wanted = options.map((o) => o.id);
  if ((d.candidates ?? []).map((x) => x.id).toSorted().join() !== wanted.toSorted().join()) return `the options are ${wanted.join(", ")}, each once, and no other`;
  if (d.candidates?.some((x) => !x.why)) return "each option says why somebody would take it";
  if (d.reasons?.some((r) => !r.citations?.length)) return "each reason cites the record it was read from";
  return (d.due !== undefined && settled.due === undefined) || (d.outcomes !== undefined && settled.outcomes === undefined) ? "it holds a day or an outcome the records no longer give" : null;
};
const questionOf = (c: Choice): Question => ({
  id: c.id, settled: c.settled, inputs: { ...c.shows, settled: c.settled, options: c.options, may_cite: c.refs, must_say: c.must },
  held: { must: c.must, shows: { ...c.shows, settled: c.settled } }, cites: c.refs, refuse: faultOf(c),
});
/** An activity that also puts choices to a person. `ids` is how the ids of its decisions begin, so it never changes another's. */
export const choosing = <A extends Finder>(a: A, ids: string, choices: (_f: Facts) => readonly Choice[]): A & Inquiry => {
  const asks: Inquiry = {
    reads: a.reads, ids, mayRead: looksAt(a), words: ["question", "candidates", "reasons"], settles: ["due", "outcomes"], questions: (f) => choices(f).map(questionOf),
    // Leaves of a model's answer only its words, and puts what code settles in its place.
    finish: (q, d, f) => ({
      due: undefined, outcomes: undefined, ...q.settled,
      candidates: (choices(f).find((c) => c.id === q.id)?.options ?? []).flatMap((o) => (d.candidates ?? []).filter((k) => k.id === o.id).map((k) => ({ id: k.id, label: k.label, ...(k.why === undefined ? {} : { why: k.why }), proposed_by: AGENT }))),
      reasons: (d.reasons ?? []).map((r) => ({ claim: r.claim, kind: r.kind, citations: (r.citations ?? []).map(({ ref }) => ({ ref })) })),
    }),
  };
  return { ...a, ...asks };
};
/** The exit check: each choice was put to a person, and an open one says what the records say. */
export const chosen = (a: Finder & Inquiry, words: string, then: Check = said(a, words)): Check => ({
  says: words, reads: [...new Set([...then.reads, placeOf(DecisionRecord)])],
  check: (f) => { const wrong = notPut(f, a); return wrong.length ? { ok: false, why: wrong.join("; ") } : then.check(f); },
});
