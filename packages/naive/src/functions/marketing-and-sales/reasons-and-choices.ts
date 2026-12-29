// The reasons and the choices of a question put to a person: which records a reason may rest on, and whose each choice is.
// An agent drafts both. A choice a person put on the table or took off it is theirs: no check reads it as ours and no
// draft changes it. Everything here is pure.
import { liveCandidates, type Candidate } from "../../engine/decision-candidates.ts";
import type { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { MarketingAndSalesAgent } from "../shared/owed.ts";
import { madeUpNumber } from "./what-a-text-says.ts";

export type { Candidate };
export type Reason = NonNullable<DecisionRecord["reasons"]>[number];
type Choices = { readonly candidates?: readonly Candidate[] };

/** The agent that performs the work of this function, as a record names who drafted something. */
export const AGENT: { readonly kind: "agent"; readonly id: string } = { kind: "agent", id: MarketingAndSalesAgent.id };
/** What a question an agent drafted says of where it comes from. */
export const DRAFTED: DecisionRecord["provenance"] = { drafted_by: AGENT };

/** Whether a question still waits for a person's answer. One who put it off has not answered it. */
export const isUnanswered = (d: DecisionRecord): boolean => d.status === "open" || d.status === "deferred";

/** The records some reasons cite, each once. */
export const citedIn = (reasons: readonly Reason[] | undefined): readonly string[] => [...new Set((reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)))];
/** The reasons that cite one record. */
export const citing = (reasons: readonly Reason[] | undefined, ref: string): readonly Reason[] => (reasons ?? []).filter((r) => citedIn([r]).includes(ref));
/** What is wrong with what some reasons rest on, or null: each cites a record, and only ones that count. `mayCiteNone` picks a reason that may cite nothing, because it says that a record is not there. */
export const miscited = (reasons: readonly Reason[], refs: readonly string[], mayCiteNone: (_r: Reason) => boolean = () => false): string | null => {
  for (const r of reasons) {
    const stray = citedIn([r]).find((ref) => !refs.includes(ref));
    if (stray !== undefined) return `"${r.claim}" rests on ${stray}, and you may name only ${refs.join(", ") || "nothing"}`;
    if (!r.citations?.length && !mayCiteNone(r)) return `"${r.claim}" names no record it rests on`;
  }
  return null;
};
/** What is wrong with the reasons of a question, or null: there is none, one is miscited, or one gives a number that is not in `shown`, when that is given. */
export const wrongReasons = (reasons: readonly Reason[] | undefined, refs: readonly string[], shown?: unknown, mayCiteNone?: (_r: Reason) => boolean): string | null =>
  !reasons?.length ? "it gives no reason" : miscited(reasons, refs, mayCiteNone) ?? (shown === undefined ? null : reasons.map((r) => madeUpNumber(r.claim, shown)).find((x) => x !== null) ?? null);

/** Whether a choice is a person's: they put it there, or took it off the table. */
export const isTheirs = (c: Candidate): boolean => c.proposed_by.kind === "person" || !liveCandidates({ candidates: [c] }).length;
/** The choices an agent drafted that nobody took off the table. */
export const ours = (d: Choices): readonly Candidate[] => (d.candidates ?? []).filter((c) => !isTheirs(c));
/** What a draft drew up of the choices, less what is a person's on the question as it stands. No draft speaks for a person. */
export const drawnUp = (d: Choices, was: Choices | undefined): readonly Candidate[] => { const theirs = new Set((was?.candidates ?? []).filter(isTheirs).map((c) => c.id)); return ours(d).filter((c) => !theirs.has(c.id)); };
/** The choices as they are kept: the drafted ones, each with what code gives it, beside the ones a person put there or took off. */
export const besideTheirs = (d: Choices, was: Choices | undefined, given: (_c: Candidate) => Partial<Candidate> = () => ({})): Candidate[] =>
  [...drawnUp(d, was).map((c) => ({ ...c, proposed_by: AGENT, ...given(c) })), ...(was?.candidates ?? []).filter(isTheirs)];
/** What is wrong with a set of choices as such, or null: there are two at least, and each has an id of its own. One a person took off the table since still counts, because taking it off was their choice. */
export const tooFew = (choices: readonly Candidate[]): string | null => choices.length < 2 ? "there are fewer than two choices" : new Set(choices.map((c) => c.id)).size < choices.length ? "two choices have one id" : null;

/** The choices a draft brings that the question does not have. */
export const newOn = (d: Choices, was: Choices | undefined): readonly Candidate[] => ours(d).filter((c) => !was?.candidates?.some((x) => x.id === c.id));
/** A question as it stands less the answer that waits beside the one in force, for when the one in force fits again. */
export const withoutProposal = <D extends Pick<DecisionRecord, "proposed">>(was: D): Omit<D, "proposed"> => { const { proposed: _waits, ...rest } = was; return rest; };
/** What is wrong with the answer a draft would put beside the one in force, or null: it names a choice that is on the table, and the draft brings no other new one. */
export const wrongNextAnswer = (d: Choices & Pick<DecisionRecord, "proposed">, was: Choices): string | null => {
  const to = d.proposed?.answer, fresh = newOn(d, was), stray = fresh.find((c) => c.id !== to);
  if (to === undefined) return "it proposes no answer";
  if (stray) return `it adds the choice ${stray.id} and does not propose it`;
  return liveCandidates({ candidates: [...(was.candidates ?? []), ...fresh] }).some((c) => c.id === to) ? null : `${to} is the id of no choice on the table`;
};
