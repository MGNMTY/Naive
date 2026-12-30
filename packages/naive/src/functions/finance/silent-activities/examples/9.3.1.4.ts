// 9.3.1.4: the policy lets others approve purchases up to 500 USD, so that right is asked for. Nobody has set a limit for refunds.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const LACKS = "Kinds of approval that have no limit, or no role above the limit";
const limits = (value?: number) => [{ id: "purchase", name: "Purchases", ...(value === undefined ? { text: "A small amount" } : { amount: { value, currency: "USD" } }) }];
const policy = rec(Policy, {
  id: "test-spending-policy", status: "approved", title: "Test spending policy", topic: "treasury", purpose: "Say who may spend", scope: "All spending", owner: "test-founder",
  rules: [{ id: "own-gain", text: "Nobody approves a payment they gain from" }], limits: limits(500), effective_from: "2026-01-01", review_date: "2027-01-01",
});
const classes = (owner: string) => [
  { id: "purchase", description: "Buying for the test business", owner, level: "decide" as const },
  { id: "refund", description: "Giving money back", owner, level: "decide" as const },
];
const rights = rec(DecisionRights, { register: "decision-rights", classes: classes("test-founder") });
const lines = rec(Constraints, { must_not: [{ id: "no-cash", statement: "Never pay a test supplier in cash" }] });
const RULE = "It must keep to this line: Never pay a test supplier in cash.";
const ask = (amount: number, above: string, rule: string): Rec => rec(Request, {
  id: requestIdFor(Delegation, { type: Policy, id: "test-spending-policy" }), wants: "delegation", about: `Give a right to approve Purchases (purchase) up to ${amount} USD. Above that, ${above} decides. ${rule}`.trim(),
  from: "9.3.1.4", basis: ["test-spending-policy"], raised: "2026-03-02", status: "requested",
});
const says = { [LACKS]: ["refund"] };

export const example: Example = {
  business: [policy, rights, lines],
  then: { leaves: [ask(500, "test-founder", RULE)], says },
  missing: [
    { input: Policy, set: null },
    { input: DecisionRights, set: null },
    { input: Constraints, set: null, then: { leaves: [ask(500, "test-founder", "Nobody has yet listed what the business must never do.")], says } },
  ],
  notGoodEnough: [
    { input: Policy, set: { limits: limits() }, when: "a limit has no amount" },
    { input: DecisionRights, set: { classes: classes("") }, when: "a kind of decision has no owner" },
    { input: Constraints, set: { must_not: [{ id: "no-cash", statement: "" }] }, when: "a line does not say what it rules out" },
  ],
  changed: [
    { input: Policy, set: { limits: limits(800) }, then: { leaves: [ask(800, "test-founder", RULE)], says } },
    { input: DecisionRights, set: { classes: classes("test-treasurer") }, then: { leaves: [ask(500, "test-treasurer", RULE)], says } },
    { input: Constraints, set: { must_not: [{ id: "no-advance", statement: "Never pay before the goods arrive" }] }, then: { leaves: [ask(500, "test-founder", "It must keep to this line: Never pay before the goods arrive.")], says } },
  ],
  takenBack: [
    { input: Policy, set: { status: "retired" } },
    { input: DecisionRights, set: null },
    { input: Constraints, set: { must_not: [] }, then: { leaves: [ask(500, "test-founder", "")], says } },
  ],
  // The right already given stands at 500 until the person who gave it changes it.
  answered: [{ record: Request, set: { status: "approved" }, input: Policy, change: { limits: limits(800) }, leaves: [] }],
};
