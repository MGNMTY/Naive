// The credit checks coming up (9.2.1.4): open sales to new customers, counted by month and by the size the policy names. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import type { Policy } from "../../../../../records/types/policy.record.ts";
import type { Work } from "../../business.ts";
import { by } from "../../money.ts";
import type { Figures } from "../../../figures-and-words.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { creditPolicy, limitsIn } from "../credit-policy.ts";

/** The policy to count by. Without one, nothing says who must be checked. */
export const rules = (f: Facts): Work<Kept<Policy>> => { const p = creditPolicy(f); return { ready: p ? [p] : [], blocked: ["no credit policy is approved and in force, so nothing says who must be checked"] }; };

const isNewAndOpen = ({ value: s }: Kept<Opportunity>): boolean => s.customer === undefined && s.pipeline_stage !== "won" && s.pipeline_stage !== "lost";
/** The size of check a sale needs: the smallest limit it fits under. */
const sizeOf = (policy: Kept<Policy> | undefined, value: NonNullable<Opportunity["value"]>): string => {
  const limits = limitsIn(policy, value.currency);
  return limits.length ? limits.find((l) => value.amount <= l.value)?.id ?? "over every limit" : `no limit in ${value.currency}`;
};
export const figures = (f: Facts): Figures => {
  const open = kept(f, Opportunity).filter(isNewAndOpen), policy = creditPolicy(f);
  const placed = open.flatMap(({ value: { value, expected_close: close } }) => value && close ? [{ month: close.slice(0, 7), size: sizeOf(policy, value) }] : []);
  return {
    "How many new customers will need each kind of credit check, month by month": by(placed.toSorted((a, b) => a.month.localeCompare(b.month)), (p) => p.month, (of) => by(of, (p) => p.size, (n) => n.length)),
    "Which open sales have no amount or closing date, so their check cannot be placed yet": open.filter(({ value: s }) => !s.value || !s.expected_close).map((s) => s.id).toSorted(),
  };
};
