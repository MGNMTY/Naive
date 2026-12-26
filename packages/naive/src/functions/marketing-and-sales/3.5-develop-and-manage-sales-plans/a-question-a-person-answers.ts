// A question that comes back each quarter or each year and that only a person answers, kept as one decision record: 3.5.1.7
// asks who works on which sales, 3.5.2.1 which customers get the closest care, and 3.5.5.3 what changes for a partner.
// Each says which questions are due and what the model is shown for each one. What is done with them is the same, and is here:
//
//   nobody has asked it yet   the options and reasons are drafted, and it is opened
//   it is open                the options and reasons are drafted again from the records as they are now
//   a person has answered it  the answer stays, and the option that fits now waits in `proposed`
//
// Nothing on a decision says how the records it rests on read when it was drafted, so an open question is put to the model
// again at each run, which is told to keep every word that still holds. A run that finds nothing new writes nothing. The
// tasks that draw up again stand before the one that asks, so a question is never drafted twice in one run.
//
// A model never takes an option off that a person put there or withdrew, never says who proposed one, and never answers.

import { liveCandidates } from "../../../engine/decision-candidates.ts";
import { create, modify, own } from "../../../engine/program/acts.ts";
import type { Brief, Facts, GenerateTask, Rec } from "../../../engine/program/program.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { AGENT, besideTheirs, isTheirs, newOn, wrongNextAnswer, wrongReasons, type Candidate } from "../reasons-and-choices.ts";
import { all, drafted, refusedIn, type Kept } from "../what-a-run-reads.ts";
import { notShown } from "./words-the-records-hold.ts";

/** One question that is due: its id, its words, what the model is shown, and the records a reason may name. */
export type Due = {
  readonly id: string;
  readonly question: string;
  readonly shown: Readonly<Record<string, unknown>>;
  readonly refs: readonly string[];
  /** Whether something a reason would name is not on record, so that a reason may say so and name nothing. */
  readonly gap: boolean;
};

const FEWEST = 2, MOST = 3;
/** The quarter a day is in, as an id holds it: `2026-q1`. */
export const quarterOf = (day: string): string => `${day.slice(0, 4)}-q${Math.ceil(Number(day.slice(5, 7)) / 3)}`;

/** Why the reasons do not rest on the records there are now, or null. */
const unsoundReason = (d: Pick<DecisionRecord, "reasons">, due: Due): string | null => wrongReasons(d.reasons, due.refs, undefined, () => due.gap);
/** An option as the model may put it: with its reason, and with no name or number the records do not hold. */
const unsoundOption = (c: Candidate, due: Due): string | null => !c.why?.trim() ? `option ${c.id} does not say why` : notShown(c.label, [due.question, due.shown]) ?? notShown(c.why, [due.question, due.shown]);

export const questions = (prefix: string, due: (_f: Facts) => readonly Due[]) => {
  const names = { ids: [prefix] as const };
  const standing = (f: Facts, id: string): Kept<DecisionRecord> | undefined => all(f, DecisionRecord).find((d) => d.id === id);
  const dueOf = (f: Facts, id: string): Due | undefined => due(f).find((q) => q.id === id);
  const brief = (q: Due, more: Readonly<Record<string, unknown>> = {}): Brief => ({ about: q.id, inputs: { ...q.shown, a_reason_may_name: q.refs, ...more }, fixed: { id: q.id } });
  const stands = (d: Kept<DecisionRecord>) => ({ options: d.candidates ?? [], reasons: d.reasons ?? [] });

  /** What is wrong with the options and reasons of a draft that is not answered, or null. */
  const refuse = (r: Rec, f: Facts): string | null => {
    const d = drafted(DecisionRecord, r), q = dueOf(f, r.id), options = d.candidates ?? [], theirs = (standing(f, r.id)?.candidates ?? []).filter(isTheirs);
    if (!q) return `${r.id} is not a question that is due`;
    if (options.length < FEWEST || options.length > MOST) return `it gives ${options.length} option${options.length === 1 ? "" : "s"}, and ${FEWEST} or ${MOST} are wanted`;
    if (new Set(options.map((c) => c.id)).size < options.length) return "two options have one id";
    const taken = options.find((c) => theirs.some((t) => t.id === c.id));
    if (taken) return `${taken.id} is an option a person put there or withdrew, so give yours another id`;
    return options.map((c) => unsoundOption(c, q)).find((x) => x !== null) ?? unsoundReason(d, q) ?? (d.reasons ?? []).map((x) => notShown(x.claim, [q.question, q.shown])).find((x) => x !== null) ?? null;
  };
  /** The options are the agent's, whatever the model said, and a person's own stay beside them. */
  const finish = (r: Rec, f: Facts): Rec => ({ ...r, value: { ...r.value, candidates: besideTheirs(r.value, standing(f, r.id)) } });

  /** What the task that asks a question for the first time does. */
  const ask = {
    act: create(DecisionRecord, "id", names), fills: ["candidates", "reasons"], refuse, finish,
    each: (f: Facts) => due(f).filter((q) => !standing(f, q.id)).map((q) => { const b = brief(q); return { ...b, fixed: { ...b.fixed, question: q.question, status: "open" } }; }),
  };
  /** What the task that draws an open question up again does. */
  const again = {
    act: modify(DecisionRecord, ["candidates", "reasons"], names), fills: ["candidates", "reasons"], refuse, finish,
    each: (f: Facts) => due(f).flatMap((q) => { const d = standing(f, q.id); return d?.status === "open" ? [brief(q, { the_question_as_it_stands: stands(d) })] : []; }),
  };
  /** What the task that puts a new proposal beside an answer does. The one that waits is replaced once another fits, and goes once the answer fits again. */
  const propose = {
    act: modify(DecisionRecord, ["candidates", "proposed"], names), fills: ["candidates", "proposed"],
    each: (f: Facts) => due(f).flatMap((q) => { const d = standing(f, q.id); return d?.status === "decided" ? [brief(q, { the_question_as_it_stands: stands(d), the_answer_a_person_gave: d.answer, ...(d.proposed ? { the_proposal_that_waits: d.proposed.answer } : {}) })] : []; }),
    refuse: (r: Rec, f: Facts): string | null => {
      const d = drafted(DecisionRecord, r), q = dueOf(f, r.id), was = standing(f, r.id);
      if (!q || !was) return `${r.id} is not a question that is due and answered`;
      return wrongNextAnswer(d, was) ?? newOn(d, was).map((c) => unsoundOption(c, q)).find((x) => x !== null) ?? null;
    },
    /** Every option stays as it stands, a new one is added at the end, and the answer that was given is no proposal. */
    finish: (r: Rec, f: Facts): Rec => {
      const d = drafted(DecisionRecord, r), was = standing(f, r.id), answer = d.proposed?.answer;
      if (!was || answer === undefined) return r;
      if (answer === was.answer) { const { proposed: _waits, ...rest } = was; return { ...r, value: rest }; }
      if (answer === was.proposed?.answer) return { ...r, value: { ...was } };
      return { ...r, value: { ...r.value, candidates: [...(was.candidates ?? []), ...newOn(d, was).map((c) => ({ ...c, proposed_by: AGENT }))], proposed: { answer, drafted_by: AGENT } } };
    },
  };
  /** Every question that is due and is not kept as it should be. A person's answer is never held against the records. */
  const wrong = (f: Facts, tasks: readonly string[]): readonly string[] => [
    ...due(f).flatMap((q) => {
      const d = standing(f, q.id);
      if (!d) return [`${q.id} is not asked yet`];
      if (d.status !== "open") return [];
      const fault = liveCandidates(d).length < FEWEST ? "it leaves fewer than two options to choose from" : unsoundReason(d, q);
      return fault ? [`${q.id}: ${fault}`] : [];
    }),
    ...refusedIn(f, ...tasks),
  ];
  return { ask, again, propose, wrong, mine: own(DecisionRecord, names.ids) } satisfies { ask: Partial<GenerateTask>; again: Partial<GenerateTask>; propose: Partial<GenerateTask>; wrong: unknown; mine: unknown };
};
