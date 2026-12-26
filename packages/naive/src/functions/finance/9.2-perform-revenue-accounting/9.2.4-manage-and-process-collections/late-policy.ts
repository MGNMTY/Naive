// What the business's policy on late payers lets it do without asking, and what a late customer said, read the same way by
// every collections activity (9.2.4). Pure.
import type { Facts } from "../../../../engine/program/program.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import type { Policy } from "../../../../records/types/policy.record.ts";
import { policyOn } from "../business.ts";
import { inWords } from "../../figures-and-words.ts";
import { kept, type Kept } from "../../records-of-a-run.ts";
import type { Bill } from "../receivables.ts";

/** The policy on late payers, once it is approved and in force. */
export const latePolicy = (f: Facts): Kept<Policy> | undefined => policyOn(f, /\blate\b|\boverdue\b|\bcollections?\b|\bdebts?\b/i);
type Limit = NonNullable<Policy["limits"]>[number];
const limitOn = (f: Facts, subject: RegExp, holds: (_l: Limit) => boolean): Limit | undefined => latePolicy(f)?.value.limits?.find((l) => holds(l) && subject.test(`${l.id} ${l.name} ${l.text ?? ""}`));

/** The most time or discount a late customer gets without asking, in the policy's words, or null when it sets none. */
export const mostTime = (f: Facts): string | null => {
  const l = limitOn(f, /\b(time|days?|weeks?|months?|discount|instal+ments?|parts?)\b/i, () => true);
  return l ? l.text ?? (l.amount ? `${l.name}, ${inWords(l.amount.value, l.amount.currency)}` : l.name) : null;
};
/** The most given up on one debt without asking, in words, or null when the policy sets none in that currency. */
export const mostGivenUp = (f: Facts, currency: string): string | null => {
  const l = limitOn(f, /\b(loss|losses|lose|give|given|settle|write|written)\b/i, (x) => x.amount?.currency === currency);
  return l?.amount ? inWords(l.amount.value, l.amount.currency) : null;
};

/** What the customer of a bill was heard to say since it was sent, the newest first. */
export const heardOn = (f: Facts, b: Bill): readonly Kept<Interaction>[] =>
  kept(f, Interaction).filter(({ value: i }) => i.customer !== undefined && i.customer === b.value.customer && i.happened_at.slice(0, 10) >= b.value.issue_date).toSorted((x, y) => y.value.happened_at.localeCompare(x.value.happened_at));
/** The newest thing they said that somebody wrote down. */
export const lastWord = (f: Facts, b: Bill): Kept<Interaction> | undefined => heardOn(f, b).find((i) => i.value.outcome);
