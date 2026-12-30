// 9.8.1.5: the risk policy says what the whole business may lose, and the test workshop has no limit of its own yet.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const KINDS = "How much risk each kind carries today", LEFT = "How much of the limit for the whole business is left";
const guess = { basis: "What a like test loss cost last year", by: "test-founder" };
const risk = (id: string, title: string, category: "operational" | "financial", high: number, cost: number): Rec => rec(Risk, {
  id, title, cause: "A test reason", consequence: "A test loss", category, owner: "test-founder", likelihood: { low: 0.05, high }, impact: { low: 1000, high: cost, currency: "USD", estimate: guess },
  treatment: "reduce", status: "open", review_date: "2026-06-30",
});
const limit = (value?: number) => [{ id: "whole-business", name: "Most the whole business may lose in a year", ...(value === undefined ? { text: "No more than it can bear" } : { amount: { value, currency: "USD" } }) }];
const business = [
  rec(Policy, { id: "test-risk-policy", status: "approved", title: "Test risk policy", topic: "risk", purpose: "Say how much may be lost", scope: "The whole test business", owner: "test-founder", rules: [{ id: "no-fraud", text: "Fraud is never accepted" }], limits: limit(20000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
  risk("test-fire", "A fire in the test workshop", "operational", 0.1, 50000), risk("test-bad-debt", "A large test customer does not pay", "financial", 0.2, 10000),
  rec(OrgUnit, { id: "test-workshop", status: "active", name: "Test workshop", classification: "department", purpose: "Build the test benches" }),
];
const parts = { policy: "policy/test-risk-policy", risks: ["risk/test-bad-debt", "risk/test-fire"], unit: "org-unit/test-workshop" };
const request = (about: string, basis: readonly string[] = [parts.policy, ...parts.risks, parts.unit]): Rec =>
  rec(Request, { id: requestIdFor(Policy, { type: Policy, id: "test-risk-policy" }), wants: "policy", about, from: "9.8.1.5", basis: [...basis], raised: "2026-03-02", status: "requested" });
const first = request("Give Test workshop a limit of 12000 USD a year for operational risk, inside the 20000 USD for the whole business. The rest stays for financial risk.");
const whole = (why: string): Rec => request(`Keep the one limit of 20000 USD for the whole business. ${why}`, [parts.policy, ...parts.risks]);
const figures = (kinds: Readonly<Record<string, number>>, left: number) => ({ [KINDS]: kinds, [LEFT]: { USD: left } });
const today = figures({ financial: 2000, operational: 5000 }, 13000), noCost = figures({}, 20000);
const higher = { limits: limit(30000) };

export const example: Example = {
  business,
  then: { leaves: [first], says: today },
  missing: [{ input: Policy, set: null }, { input: Risk, set: null }, { input: OrgUnit, set: null, then: { leaves: [whole("Its parts were not looked at.")], says: today } }],
  notGoodEnough: [
    { input: Policy, set: { limits: limit() }, when: "the policy gives only words and no figure" },
    { input: Risk, set: { impact: { low: 0, high: 0, currency: "USD", estimate: guess } }, when: "no cost stands beside the risks", then: { leaves: [request("Give Test workshop a limit of 12000 USD a year, inside the 20000 USD for the whole business. Two risks were left out because no cost stands beside them.", [parts.policy, parts.unit])], says: noCost } },
    { input: OrgUnit, set: { classification: undefined }, when: "the unit does not say what kind of part it is", then: { leaves: [whole("Test workshop does not say what kind of part it is.")], says: today } },
  ],
  changed: [
    { input: Policy, set: higher, then: { leaves: [request("Give Test workshop a limit of 18000 USD a year for operational risk, inside the 30000 USD for the whole business. The rest stays for financial risk.")], says: figures({ financial: 2000, operational: 5000 }, 23000) } },
    { input: Risk, set: { likelihood: { low: 0.1, high: 0.25 } }, then: { leaves: [], says: figures({ financial: 2500, operational: 12500 }, 5000) } },
    { input: OrgUnit, set: { name: "Test factory" }, then: { leaves: [request("Give Test factory a limit of 12000 USD a year for operational risk, inside the 20000 USD for the whole business. The rest stays for financial risk.")], says: today } },
  ],
  takenBack: [
    { input: Policy, set: { status: "retired" } },
    { input: Risk, set: { status: "closed" }, then: { leaves: [request("Give Test workshop a limit of 12000 USD a year, inside the 20000 USD for the whole business. No risk is open today.", [parts.policy, parts.unit])], says: noCost } },
    { input: OrgUnit, set: { status: "retired" }, then: { leaves: [whole("Test workshop is closed, and its share goes to no other part.")], says: today } },
  ],
  // The limit was agreed. A higher one for the whole business takes nothing away from the part, so the answer stands.
  answered: [{ record: Request, set: { status: "approved" }, input: Policy, change: higher, leaves: [] }],
};
