// How Taxes puts a choice to a person as a decision record. Code settles what may be chosen, what each option comes to and
// by when, and a model puts it into words. An open question is brought up to date when the records move, and an answered
// one is never touched.
import { create, modify, placeOf } from "../../../engine/program/acts.ts";
import { task, type Check, type Facts, type GenerateTask, type Prompt, type Rec } from "../../../engine/program/program.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { asRecord, kept, said, spared, without, wrongWords, type Asker } from "../asks-for-records.ts";

/** An option code offers. The model words it and may add none. */
export interface Option { readonly id: string; readonly means: string }
type Settled = Partial<Pick<DecisionRecord, "question" | "due" | "outcomes">>;
/** One question for a person: what code settles about it, the options, what the model is shown, what it may cite and what it has to say as it is. */
export interface Choice {
  readonly id: string;
  readonly settled: Settled;
  readonly options: readonly Option[];
  readonly shows: Readonly<Record<string, unknown>>;
  readonly refs: readonly string[];
  readonly must: readonly string[];
}
/** An activity that puts choices to a person. `ids` is how the ids of its decisions begin, so it never changes another's. */
export interface Chooser extends Asker { readonly ids: string; readonly choices: (_f: Facts) => readonly Choice[] }

const AGENT = { kind: "agent", id: "finance-agent" } as const;
const WORDS = ["question", "candidates", "reasons"] as const;
/** What code settles and may take back again. */
const SETTLED = ["due", "outcomes"] as const;
const textOf = (d: DecisionRecord, asksItself: boolean): string => [...(asksItself ? [d.question] : []), ...(d.candidates ?? []).flatMap((c) => [c.label, c.why ?? ""]), ...(d.reasons ?? []).map((r) => r.claim)].join("\n");
/** What is wrong with the words of a decision, or null. */
const faultOf = (d: DecisionRecord | null, c: Choice): string | null => {
  if (!d) return "it is no decision record";
  const ids = (d.candidates ?? []).map((x) => x.id), wanted = c.options.map((o) => o.id), refs = (d.reasons ?? []).map((r) => (r.citations ?? []).map((x) => x.ref));
  if (ids.toSorted().join() !== wanted.toSorted().join()) return `the options are ${wanted.join(", ")}, each once, and no other`;
  if (d.candidates?.some((x) => !x.why)) return "each option says why somebody would take it";
  if (!refs.length || refs.some((r) => !r.length)) return "it gives reasons, and each reason cites the record it was read from";
  const strange = refs.flat().find((r) => !c.refs.includes(r));
  if (strange !== undefined) return `${strange} is no record it was shown, so it cannot be cited`;
  return wrongWords(textOf(d, c.settled.question === undefined), { shows: { ...c.shows, settled: c.settled }, must: c.must });
};
const sameSettled = (d: DecisionRecord, { settled }: Choice): boolean =>
  (settled.question === undefined || settled.question === d.question) && settled.due === d.due && JSON.stringify(settled.outcomes) === JSON.stringify(d.outcomes);

const at = (f: Facts, c: Choice): DecisionRecord | undefined => kept(f, DecisionRecord).find((d) => d.id === c.id);
const toAsk = (f: Facts, c: Chooser): readonly Choice[] => c.choices(f).filter((x) => !at(f, x));
const toAskAgain = (f: Facts, c: Chooser): readonly Choice[] => c.choices(f).filter((x) => { const d = at(f, x); return d?.status === "open" && (!sameSettled(d, x) || faultOf(d, x) !== null); });

const common = (c: Chooser) => ({ reads: c.needs, mayRead: [...spared(c), ...([...c.needs, ...spared(c)].some((t) => t.id === DecisionRecord.id) ? [] : [DecisionRecord])], fills: ["id", ...WORDS] });
const refuse = (c: Chooser) => (d: Rec, f: Facts): string | null => { const x = c.choices(f).find((o) => o.id === d.id); return x ? faultOf(asRecord(DecisionRecord, d.value), x) : `${d.id} is not a choice to make`; };
/** Leaves of a model's answer only its words, and puts what code settles in its place. */
const finish = (c: Chooser) => (d: Rec, f: Facts): Rec => {
  const written = asRecord(DecisionRecord, d.value), x = c.choices(f).find((o) => o.id === d.id);
  if (!written || !x) return d;
  return { ...d, value: { ...without(written, SETTLED), ...x.settled,
    candidates: x.options.flatMap((o) => (written.candidates ?? []).filter((k) => k.id === o.id).map((k) => ({ id: k.id, label: k.label, why: k.why, proposed_by: AGENT }))),
    reasons: (written.reasons ?? []).map((r) => ({ claim: r.claim, kind: r.kind, citations: (r.citations ?? []).map(({ ref }) => ({ ref })) })),
  } };
};
const inputs = (x: Choice) => ({ ...x.shows, settled: x.settled, options: x.options, may_cite: x.refs, must_say: x.must });

/** What nobody words again: every field of an open decision but the ones the task owns. */
const untouched = (d: DecisionRecord | undefined): Readonly<Record<string, unknown>> => without(d ?? {}, [...WORDS, ...SETTLED]);
/** A model words each choice nobody has been asked about yet. */
export const ask = (c: Chooser, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: create(DecisionRecord, "id", { ids: [c.ids] }), ...common(c), prompt, refuse: refuse(c), finish: finish(c),
  each: (f) => toAsk(f, c).map((x) => ({ about: x.id, inputs: inputs(x), fixed: { ...x.settled, id: x.id, status: "open" } })),
});
/** A model words an open choice again once the records it rests on have moved. */
export const askAgain = (c: Chooser, title: string, prompt: Prompt): GenerateTask => task.worker.generate({
  title, act: modify(DecisionRecord, [...WORDS, ...SETTLED], { ids: [c.ids] }), ...common(c), prompt, refuse: refuse(c), finish: finish(c),
  each: (f) => toAskAgain(f, c).map((x) => ({ about: x.id, inputs: { ...inputs(x), standing: at(f, x) }, fixed: { ...untouched(at(f, x)), ...x.settled } })),
});
/** The exit check: each choice was put to a person, and an open one says what the records say. */
export const chosen = (c: Chooser, words: string, then: Check = said(c, words)): Check => ({
  says: words, reads: [...new Set([...then.reads, placeOf(DecisionRecord)])],
  check: (f) => {
    const wrong = [...toAsk(f, c).map((x) => `${x.id} was not asked`), ...toAskAgain(f, c).map((x) => `${x.id} is not up to date`)];
    return wrong.length ? { ok: false, why: wrong.join("; ") } : then.check(f);
  },
});
