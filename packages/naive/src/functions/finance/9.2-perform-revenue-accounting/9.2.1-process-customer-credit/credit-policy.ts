// What the business's credit policy lets it do without asking, read the same way by every credit activity (9.2.1). Pure.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import type { Policy } from "../../../../records/types/policy.record.ts";
import { policyOn } from "../business.ts";
import { says } from "../../figures-and-words.ts";
import { kept, type Kept } from "../../records-of-a-run.ts";

/** The policy on who may pay later, once it is approved and in force. */
export const creditPolicy = (f: Facts): Kept<Policy> | undefined => policyOn(f, /\bcredit\b(?! notes?\b)|\bpay later\b/i);

/** One limit of a policy that is an amount of money. */
export interface Limit { readonly id: string; readonly name: string; readonly value: number }
/** The limits in one currency, smallest first. An amount in another currency cannot be held against them. */
export const limitsIn = (policy: Kept<Policy> | undefined, currency: string): readonly Limit[] =>
  (policy?.value.limits ?? []).flatMap((l) => l.amount?.currency === currency ? [{ id: l.id, name: l.name, value: l.amount.value }] : []).toSorted((a, b) => a.value - b.value);
/** The most a new customer may get without asking: the limit that speaks of new customers, or else the smallest. */
export const newCustomerLimit = (policy: Kept<Policy> | undefined, currency: string): number | null => {
  const limits = limitsIn(policy, currency);
  return (limits.find((l) => /\bnew\b/i.test(l.name)) ?? limits[0])?.value ?? null;
};

/** The credit decisions a person took about a customer, the newest first. */
export const creditDecisions = (f: Facts, customer: string): readonly Kept<DecisionRecord>[] =>
  kept(f, DecisionRecord).filter(({ value: d }) => d.status === "decided" && /\bcredit\b/i.test(d.question) && says(d.question, customer))
    .toSorted((a, b) => (b.value.decided_at ?? "").localeCompare(a.value.decided_at ?? ""));
/** The amount an answer names, such as 5000 USD, or undefined. */
export const amountIn = (answer: string | null | undefined): string | undefined => /\d[\d.,]*\s[A-Z]{3}\b/.exec(answer ?? "")?.[0];
