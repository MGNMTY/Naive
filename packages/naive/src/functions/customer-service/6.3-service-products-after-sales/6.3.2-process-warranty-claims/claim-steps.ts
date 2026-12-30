// Where each warranty claim stands in 6.3.2: which step it waits for, whom a person is asked about, and when an activity
// opens and is done. Every step adds its own part to the claim, so what a claim lacks says which step it is at. A claim
// that is over, was rejected or is done with is asked about by no step that only prepares the decision.
//
// One run serves every claim of the business, because four activities of the process write records that do not name a
// claim. So a no never stops a run: an activity is met once everybody was asked, and its grade says for which claims an
// answer is still missing. The process starts again each week, and asks those again.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Check, Facts, Guard, Rec, Verdict } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { CLAIM_DECISION, held, record } from "../../activity-tasks.ts";

export type Claim = WarrantyClaim & { readonly id: string };
export const claimsOf = (f: Facts): readonly Claim[] => held(f, WarrantyClaim);
export const caseOf = (f: Facts, c: Claim): SupportCase | undefined => held(f, SupportCase).find((x) => x.id === c.case);
/** The claim a person is asked about, with what they gave so far in it. */
export const asClaim = (r: Rec): Claim => ({ ...r.value, id: r.id }) as Claim;

/** The claim written here for a case. A person may name theirs as they like. */
export const claimIdFor = (caseId: string): string => `claim-${caseId}`;
/** Whether a case is a customer's claim that can still be answered. */
export const isClaimed = (x: SupportCase | undefined): boolean => x?.reason === "warranty" && x.status !== "closed";

/** What a person decided on a claim, or undefined while nobody has. The decision carries the id of the case. */
export const decisionOn = (f: Facts, c: Claim): (DecisionRecord & { readonly id: string; readonly answer: "approve" | "reject" }) | undefined => {
  const d = held(f, DecisionRecord).find((x) => x.id === `${CLAIM_DECISION}${c.case}`), answer = d?.answer;
  return d?.status === "decided" && (answer === "approve" || answer === "reject") ? { ...d, answer } : undefined;
};

/** Whether nothing is left to do with a claim: it ended, or its case is no claim after all and nobody had answered anything about it yet. */
export const isOver = (c: Claim, f: Facts): boolean => c.status === "resolved" || c.status === "closed" || c.status === "withdrawn"
  || (c.failed_on === undefined && c.id === claimIdFor(c.case) && !isClaimed(caseOf(f, c)));
/** Whether what comes before the decision and the work has no use any more: the claim is over, was rejected, or something was done. */
export const isSettled = (c: Claim, f: Facts): boolean => isOver(c, f) || c.done !== undefined || decisionOn(f, c)?.answer === "reject";

/** Where a claim stands at one step: a person is to be asked, an earlier step has yet to say something, or this step has nothing left to do with it. */
export type At = "due" | "early" | "past";
export type Step = {
  /** What the step needs of a claim, as a sentence that is true once one has it. */
  readonly needs: string;
  /** What is missing while nobody has answered, as the end of "nobody has said yet". */
  readonly asks: string;
  readonly at: (_c: Claim, _f: Facts) => At;
};
const standingAt = (s: Step, at: At, f: Facts): readonly Claim[] => claimsOf(f).filter((c) => s.at(c, f) === at);
/** The claims a person is asked about at a step. */
export const isDueAt = (s: Step) => (r: Rec, f: Facts): boolean => s.at(asClaim(r), f) === "due";

/** Opens while a claim is due, or `also` finds work. Once no claim waits for an earlier step it opens too, finds nothing to do and is met, so a run whose claims are all past it can end as done. */
export const opensAt = (s: Step, also: (_f: Facts) => boolean = () => false): Guard => {
  const reads = [WarrantyClaim, SupportCase, DecisionRecord].map(placeOf);
  return {
    says: `a customer claims under a warranty, and ${s.needs}`, reads,
    lacks: (f) => { const early = standingAt(s, "early", f).map((c) => c.id); return early.length ? `${s.needs}, which ${early.join(", ")} does not have yet` : "a customer claims under a warranty"; },
    rests: (f) => held(f, SupportCase).length > 0,
    holds: (f) => also(f) || standingAt(s, "due", f).length > 0 || (claimsOf(f).length > 0 && standingAt(s, "early", f).length === 0),
  };
};

const listed = (ids: readonly string[]): string => ids.join(", ");
/** Done when code has written all it owes, which is what `owed` still finds, and everybody was asked. A claim or a unit still without an answer lowers the grade and names itself. */
export const answeredAt = (s: Step, { owed, reads = [], unsaid = () => [] }: {
  readonly owed?: (_f: Facts) => readonly Rec[]; readonly reads?: readonly RecordHandle[]; readonly unsaid?: (_f: Facts) => readonly string[];
} = {}): Check => ({
  says: `each claim that can be answered was asked about, and whoever has no answer yet is named`,
  reads: [WarrantyClaim, SupportCase, DecisionRecord, ...reads].map(placeOf),
  check: (f): Verdict => {
    const left = (owed?.(f) ?? []).map((r) => r.id), due = standingAt(s, "due", f).map((c) => c.id);
    if (left.length) return { ok: false, why: `${listed(left)} does not say yet what the records do` };
    const lowers = [...(due.length ? [`nobody has said yet ${s.asks} for ${listed(due)}`] : []), ...unsaid(f)];
    return { ok: true, why: lowers.length ? "everybody who can answer was asked" : "no claim is left to ask about here", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
});

/** A claim with some fields changed, as code writes it. A field given as undefined is taken out. */
export const withFields = (c: Claim, more: Partial<WarrantyClaim> | { readonly done: undefined }): Rec => record({ ...c, ...more });

type Sum = { readonly amount: number; readonly currency: string };
export const money = (s: Sum): string => `${s.amount} ${s.currency}`;
/** Who claims, on what and why, as every question about a claim begins. */
export const claimShown = (c: Claim, f: Facts): string => {
  const x = caseOf(f, c);
  if (!x) return `Claim ${c.id} names case ${c.case}, which is not there.`;
  return `${x.customer ? `Customer ${x.customer}` : "A customer the case does not name"} claims on ${x.product ?? "a product the case does not name"}: ${x.summary.replace(/[.\s]+$/, "")}.`;
};
/** The part that failed and the day, as far as somebody said so. */
export const faultShown = (c: Claim): string => {
  const part = c.failed_part ? `${c.failed_part.name}${c.failed_part.number ? ` (${c.failed_part.number})` : ""}` : null;
  return `${part ? `The part that failed is ${part}` : "Nobody named the part that failed"}${c.failed_on ? `, and the fault was found on ${c.failed_on}` : ""}.`;
};

/** Why a day a person gave cannot be, or null: it has not come, or it is before something that had to come first. */
export const wrongDay = (what: string, day: string | undefined, f: Facts, first?: { readonly day: string | undefined; readonly was: string }): string | null => {
  if (day === undefined) return null;
  if (day > f.today) return `${what} is ${day}, a day that has not come yet`;
  return first?.day !== undefined && day < first.day ? `${what} is ${day}, before ${first.was} on ${first.day}` : null;
};
