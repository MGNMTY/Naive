// A question to a person that an activity keeps up to date: opened once for each occasion, drawn up again while nobody has
// answered it, and left alone once somebody has, with what would now be proposed waiting beside the answer. 3.2.2.4, 3.2.5.4
// and 3.2.7.4 each ask one. Code settles which occasions there are, the id, the state and who proposed what. A worker
// writes the choices and the reasons, and code sends back any that do not rest on the records there are.
//
//   questionTasks(topic)   the three tasks: draw an open question up again, propose beside an answer, open a new one
//   questionAsked(topic)   the exit check
import { create, modify, placeOf, type FieldOf } from "../../../engine/program/acts.ts";
import { task, type Check, type Facts, type GenerateTask, type Prompt, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";

export type Candidate = NonNullable<DecisionRecord["candidates"]>[number];
export type Reason = NonNullable<DecisionRecord["reasons"]>[number];
/** What a worker wrote of a question, less any choice a person put there, which nobody but them may change. */
export type Words = { readonly question: string; readonly candidates: readonly Candidate[]; readonly reasons: readonly Reason[] };

/** One thing to ask about, as the records are now. */
export type Occasion = {
  /** The decision's id. Null when it follows from the words, and then `named` gives it. */
  readonly id: string | null;
  readonly named?: (_w: Words) => string | null;
  /** The decision there is about it already. */
  readonly stands: DecisionRecord | undefined;
  /** Whether a question is owed when there is none. */
  readonly opens: boolean;
  /** What code gives the question itself. */
  readonly settled: Pick<Partial<DecisionRecord>, "question" | "decides">;
  readonly shown: Readonly<Record<string, unknown>>;
  /** What in these words does not rest on the records, or null. */
  readonly wrong: (_w: Words) => string | null;
  /** Something came in that may belong in an open question whose words still hold. */
  readonly news?: boolean;
};
export type Topic = {
  /** The activity that asks. */
  readonly at: string;
  /** How the ids of its decisions begin. */
  readonly ids: readonly [string, ...string[]];
  readonly reads: readonly [RecordHandle, ...RecordHandle[]];
  readonly mayRead?: readonly RecordHandle[];
  readonly occasions: (_f: Facts) => readonly Occasion[];
  readonly prompts: { readonly open: Prompt; readonly again: Prompt; readonly propose: Prompt };
  /** Whether the worker words the question too. */
  readonly wordsTheQuestion?: true;
  /** Whether the worker may answer that there is nothing to ask. Unset, code alone settles that. */
  readonly mayFindNothing?: true;
  /** Whether a proposal beside an answer may bring a choice of its own. */
  readonly addsChoices?: true;
};

/** Who proposes, on every choice and proposal this process group writes. */
export const PROPOSER = { kind: "agent", id: "marketing-and-sales" } as const;

/** The id of the choice to change nothing, where a question has one, so that code can see that it is there. */
export const LEAVE = "leave-as-it-is";

const isTheirs = (c: Candidate): boolean => c.proposed_by.kind === "person";
const wordsOf = (d: Readonly<Record<string, unknown>>): Words => {
  const { question = "", candidates = [], reasons = [] } = d as Partial<DecisionRecord>;
  return { question, candidates: candidates.filter((c) => !isTheirs(c)), reasons };
};
const isStale = (o: Occasion): string | null => o.stands ? o.wrong(wordsOf(o.stands)) ?? (o.settled.question !== undefined && o.stands.status === "open" && o.stands.question !== o.settled.question ? "its question has changed" : null) : null;
const toRedraw = (o: Occasion): boolean => o.stands?.status === "open" && (o.news === true || isStale(o) !== null);
const toPropose = (o: Occasion): boolean => o.stands?.status === "decided" && !o.stands.proposed && isStale(o) !== null;
const toOpen = (o: Occasion): boolean => !o.stands && o.opens;

const taskIds = (t: Topic) => ({ again: `${t.at}.N1`, propose: `${t.at}.N2`, open: `${t.at}.N3` });

export const questionTasks = (t: Topic): Readonly<Record<string, GenerateTask>> => {
  const ids = taskIds(t), names = { ids: t.ids }, words: readonly FieldOf<DecisionRecord>[] = [...(t.wordsTheQuestion ? ["question" as const] : []), "candidates", "reasons"], mayRead = t.mayRead ?? [];
  const occasionOf = (id: string, f: Facts): Occasion | undefined => { const all = t.occasions(f); return all.find((o) => o.stands?.id === id || o.id === id) ?? all.find((o) => o.id === null && toOpen(o)); };
  const refuse = (d: Rec, f: Facts): string | null => {
    const o = occasionOf(d.id, f), w = wordsOf(d.value);
    if (!o) return `${d.id} is nothing to ask about`;
    if (w.candidates.length < 2) return "a question needs two choices at least";
    if (new Set(w.candidates.map((c) => c.id)).size < w.candidates.length) return "two choices have one id";
    return o.wrong(w) ?? (o.named && !o.stands && o.named(w) === null ? "it rests on nothing that would name it" : null);
  };
  /** The draft with who proposed each choice, the choices people added, and the id its words give it. */
  const finish = (d: Rec, f: Facts): Rec => {
    const o = occasionOf(d.id, f), w = wordsOf(d.value), id = (o?.stands ? null : o?.named?.(w)) ?? d.id;
    return { id, value: { ...d.value, id, candidates: [...w.candidates.map((c) => ({ ...c, proposed_by: PROPOSER })), ...(o?.stands?.candidates ?? []).filter(isTheirs)] } };
  };
  const drawn = { refuse, finish };
  return {
    [ids.again]: task.worker.generate({
      title: "Draw an open question up again from the records as they are now", act: modify(DecisionRecord, ["question", "candidates", "reasons"], names), reads: [...t.reads, DecisionRecord], mayRead,
      fills: ["id", ...words], prompt: t.prompts.again, ...drawn,
      each: (f) => t.occasions(f).filter(toRedraw).map((o) => ({ about: o.stands!.id, inputs: { ...o.shown, now: wordsOf(o.stands!), ...(isStale(o) ? { no_longer_holds: isStale(o) } : {}) }, fixed: o.settled.question === undefined ? {} : { question: o.settled.question } })),
    }),
    [ids.propose]: task.worker.generate({
      title: "Put what would now be proposed beside the answer a person gave", act: t.addsChoices ? modify(DecisionRecord, ["proposed", "candidates"], names) : modify(DecisionRecord, ["proposed"], names), reads: [...t.reads, DecisionRecord], mayRead,
      fills: ["id", "proposed", ...(t.addsChoices ? ["candidates"] : [])], prompt: t.prompts.propose,
      each: (f) => t.occasions(f).filter(toPropose).map((o) => ({ about: o.stands!.id, inputs: { ...o.shown, answered: { question: o.stands!.question, candidates: o.stands!.candidates ?? [], reasons: o.stands!.reasons ?? [], answer: o.stands!.answer }, no_longer_holds: isStale(o) } })),
      refuse: (d, f) => {
        const o = occasionOf(d.id, f), next = (d.value as Partial<DecisionRecord>).proposed, ids = new Set([...(o?.stands?.candidates ?? []), ...(t.addsChoices ? wordsOf(d.value).candidates : [])].map((c) => c.id));
        if (!next) return "it proposes nothing: answer with an empty array when the answer still holds";
        if (next.answer === o?.stands?.answer) return "the answer in force is that choice already: answer with an empty array when it still holds";
        return ids.has(next.answer) ? null : `${next.answer} is the id of no choice`;
      },
      finish: (d, f) => {
        const was = occasionOf(d.id, f)?.stands?.candidates ?? [], next = (d.value as Partial<DecisionRecord>).proposed?.answer;
        const added = t.addsChoices ? wordsOf(d.value).candidates.filter((c) => !was.some((x) => x.id === c.id)).map((c) => ({ ...c, proposed_by: PROPOSER })) : [];
        return { ...d, value: { ...d.value, ...(added.length ? { candidates: [...was, ...added] } : { candidates: was }), proposed: { answer: next, drafted_by: PROPOSER } } };
      },
    }),
    [ids.open]: task.worker.generate({
      title: "Open the question", act: create(DecisionRecord, "id", names), reads: t.reads, mayRead: [...mayRead, DecisionRecord],
      fills: ["id", ...words], prompt: t.prompts.open, ...drawn,
      each: (f) => t.occasions(f).filter(toOpen).map((o) => ({ ...(o.id === null ? {} : { about: o.id }), inputs: o.shown, fixed: { ...o.settled, status: "open" } })),
    }),
  };
};

/** The exit check: every question owed is there, and each open one rests on the records. */
export const questionAsked = (t: Topic, asked: (_f: Facts) => string | null = () => null): Check => ({
  says: "each question that is owed is open or answered, and what an open one says rests on the records as they are",
  reads: [...t.reads, ...(t.mayRead ?? []), DecisionRecord].map(placeOf),
  check: (f) => {
    const ids = taskIds(t), refused = (id: string): boolean => f.undrafted?.has(id) ?? false, lowers = asked(f);
    const why = t.occasions(f).flatMap((o): readonly string[] =>
      toOpen(o) ? (!t.mayFindNothing || refused(ids.open) ? [`${o.id ?? "the question"} is not open yet`] : [])
        : o.stands?.status === "open" && isStale(o) ? [`${o.stands.id}: ${isStale(o)}`]
          : toPropose(o) && refused(ids.propose) ? [`${o.stands!.id} has nothing beside its answer yet`] : []);
    return why.length ? { ok: false, why: why.join("; ") } : { ok: true, why: "every question that is owed is asked", ...(lowers ? { lowers } : {}) };
  },
});
