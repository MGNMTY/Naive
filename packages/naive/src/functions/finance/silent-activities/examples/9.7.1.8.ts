// 9.7.1.8: one bank account, one risk to it, and two people who can work on payments. IT is asked to set up the link to
// the bank so that it keeps to the rules, and the request follows the risk until a person approves it.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const ONE = "Whether any one person could both prepare and release a payment";
const people = (secondHat: "finance" | "it") => [
  { id: "test-founder", name: "Test Founder", role: "founder", hats: ["strategy" as const, "finance" as const] },
  { id: "test-helper", name: "Test Helper", role: "helper", hats: [secondHat] },
];
const ceiling = (value: number) => [{ id: "one-payment", name: "Most that may leave in one payment", amount: { value, currency: "USD" } }];
const business = [
  rec(MoneyAccount, { id: "test-main", name: "Test main account", party: "test-bank" }),
  rec(Risk, {
    id: "test-stolen-sign-in", title: "A stolen test sign in", cause: "Someone learns the password for the bank", consequence: "Money leaves the test account", category: "financial", owner: "test-founder",
    likelihood: { low: 0.05, high: 0.1 }, impact: { low: 1000, high: 5000, currency: "USD", estimate: { basis: "The test balance", by: "test-founder" } }, treatment: "reduce", status: "open", review_date: "2026-09-01", related: ["money/test-main"],
  }),
  rec(People, { venture: "test-business", mode: "team", people: people("finance") }),
  rec(Policy, { id: "test-treasury-policy", status: "approved", title: "Test treasury policy", topic: "treasury", purpose: "Keep payments safe", scope: "Every account", owner: "test-founder", rules: [{ id: "two", text: "Two people see every payment" }], limits: ceiling(5000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
/** The request as it is raised. The risk and the ceiling are left out when there is none to go by. */
const request = (risk: string | null, most: number | null, account = "Test main account", none = "No risk of our own was listed, so these are the usual rules."): Rec => rec(Request, {
  id: requestIdFor(Connection, { type: MoneyAccount, id: "test-main" }), wants: "connection", from: "9.7.1.8", raised: "2026-03-02", status: "requested", basis: ["test-main", ...(risk === null ? [] : ["test-stolen-sign-in"])],
  about: [`Set up the link to ${account} so that nobody signs in with a password alone and nobody releases a payment they prepared.`, risk === null ? none : `This answers the risk: ${risk}.`, ...(most === null ? [] : [`Let no payment above ${most} USD leave.`])].join(" "),
});
const TITLE = "A stolen test sign in";
const says = (r: Rec, one: boolean | null = false): Result => ({ leaves: [r], says: { [ONE]: one } });

export const example: Example = {
  business,
  then: says(request(TITLE, 5000)),
  missing: [{ input: MoneyAccount, set: null }, { input: Risk, set: null, then: says(request(null, 5000)) }, { input: People, set: null }, { input: Policy, set: null, then: says(request(TITLE, null)) }],
  notGoodEnough: [
    { input: MoneyAccount, set: { party: undefined }, when: "nothing says which bank holds the account" },
    { input: Risk, set: { related: undefined }, when: "the risk does not say which account it is about", then: says(request(null, 5000, undefined, "The risk listed, A stolen test sign in, names no account, so these are the usual rules.")) },
    { input: People, set: { people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] }, when: "nothing says who works on payments", then: says(request(TITLE, 5000), null) },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no ceiling", then: says(request(TITLE, null)) },
  ],
  changed: [
    { input: MoneyAccount, set: { name: "Test daily account" }, then: says(request(TITLE, 5000, "Test daily account")) },
    { input: Risk, set: { title: "A false test payment" }, then: says(request("A false test payment", 5000)) },
    // The helper moved to other work, so one person is left to do both. The rules asked for stay the same.
    { input: People, set: { people: people("it") }, then: says(request(TITLE, 5000), true) },
    { input: Policy, set: { limits: ceiling(3000) }, then: says(request(TITLE, 3000)) },
  ],
  takenBack: [
    { input: MoneyAccount, set: null },
    { input: Risk, set: { status: "closed" }, then: says(request(null, 5000)) },
    { input: People, set: null },
    { input: Policy, set: { status: "retired" }, then: says(request(TITLE, null)) },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: Risk, change: { title: "A false test payment" }, leaves: [] }],
};
