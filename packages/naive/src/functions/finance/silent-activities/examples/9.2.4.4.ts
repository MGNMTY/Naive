// 9.2.4.4: two late accounts talked over in one meeting. A person says what was said, and the open question gains its reasons.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const ORDER = "The late accounts in the order to discuss them", SINCE = "What was paid since the last meeting";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, invoice_number: string, customer: string, due_date: string, amount: number): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer, invoice_number, issue_date: "2026-01-05", due_date, currency: "USD", lines: [{ description: "Test benches", line_amount: usd(amount) }], payable_amount: usd(amount),
});
const paid = (id: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-7", value_date, requested_execution_date: value_date, amount: usd(amount), money_account: "test-account" });
const policy = rec(Policy, {
  id: "test-late-policy", status: "approved", title: "Test policy on late payers", topic: "treasury", purpose: "Say what happens when a customer pays late", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "talk", text: "Hear sales and delivery before giving up money" }],
  limits: [{ id: "loss", name: "Most given up on one late account without asking", amount: usd(500) }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
type Reasons = NonNullable<DecisionRecord["reasons"]>;
const FIRST: Reasons = [{ claim: "2500 USD is still owed and was due on 2026-02-10", kind: "for" }];
const decision = (reasons: Reasons): Rec => rec(DecisionRecord, {
  id: "overdue-test-bill-7", question: "What do we do next about bill TEST-107 to test-cafe?", status: "open", decides: { path: "finance/invoices/test-bill-7.json" },
  options: ["Call and agree a date", "Offer a plan to pay in parts"], reasons, provenance: { drafted_by: { kind: "agent" } },
});
const LATE = "Two test benches came late, so the cafe holds back the rest", VISIT = "I visit the cafe on 5 March and agree a date", CLUB = "The club changed its bank, and I call on Friday to see the payment";
const heard = (limit: number | null = 500, before: Reasons = FIRST): Rec => decision([...before, { claim: `Delivery said: ${LATE}`, kind: "against" }, ...(limit === null ? [] : [{ claim: `The policy lets us give up ${limit} USD without asking`, kind: "context" as const }])]);
const last = rec(Meeting, {
  id: "overdue-accounts-2026-02-16", title: "Overdue accounts, 2026-02-16", goal: "Agree the next step on each late test account", outcome_expected: ["A step for each"], called_by: "finance-agent",
  attendees: [{ id: "test-seller", kind: "person" }], status: "closed", opened_at: "2026-02-16T10:00:00Z", closed_at: "2026-02-16T10:30:00Z",
  agenda: [{ id: "test-bill-8", title: "TEST-108, test-club", status: "done", owner: "test-seller", result: "Send a reminder" }], outcome: { reached: "yes", summary: "One step agreed" },
});
const CLUB_ITEM = { id: "test-bill-8", title: "TEST-108, test-club", status: "done", owner: "test-seller", result: CLUB } as const;
const cafeItem = (linked: boolean) => ({ id: "test-bill-7", title: "TEST-107, test-cafe", status: "done", owner: "test-seller", result: VISIT, ...(linked ? { decisions: ["overdue-test-bill-7"] } : {}) } as const);
const meeting = ({ linked = true, cafeFirst = false } = {}): Rec => rec(Meeting, {
  id: "overdue-accounts-2026-03-02", title: "Overdue accounts, 2026-03-02", goal: "Agree the next step on each late account", outcome_expected: ["A next step and an owner for each account on the list"], called_by: "finance-agent",
  attendees: [{ id: "test-seller", kind: "person" }, { id: "test-maker", kind: "person" }], status: "closed", opened_at: "2026-03-02T08:30:00Z", closed_at: "2026-03-02T08:40:00Z",
  agenda: cafeFirst ? [cafeItem(linked), CLUB_ITEM] : [CLUB_ITEM, cafeItem(linked)],
  minutes: [
    { at: "2026-03-02T08:30:00Z", by: "test-seller", item: "test-bill-8", text: CLUB },
    { at: "2026-03-02T08:35:00Z", by: "test-maker", item: "test-bill-7", text: LATE },
    { at: "2026-03-02T08:40:00Z", by: "test-seller", item: "test-bill-7", text: VISIT },
  ],
  outcome: { reached: "yes", summary: "2 of 2 accounts have a next step and an owner" },
});
const OLDEST = ["test-bill-8", "test-bill-7"], LARGEST = ["test-bill-7", "test-bill-8"];
const says = (since: number | null = 1000, order = OLDEST) => ({ [ORDER]: order, [SINCE]: since });
const noLimit = { leaves: [meeting(), heard(null)], says: says() };

const off = givenUpOn("test-bill-8", { leaves: [meeting(), heard()], says: says() }, { leaves: [], says: says() });

export const example: Example = {
  business: [bill("test-bill-7", "TEST-107", "test-cafe", "2026-02-10", 4000), bill("test-bill-8", "TEST-108", "test-club", "2026-01-20", 900), paid("test-receipt-1", "2026-02-14", 500), paid("test-receipt-2", "2026-02-20", 1000), decision(FIRST), last, policy, givenUp("test-club")],
  then: { leaves: [meeting(), heard()], says: says() },
  missing: [
    { input: DecisionRecord, set: null, then: { leaves: [meeting({ linked: false })], says: says() } },
    { input: Invoice, set: null },
    { input: Payment, set: null },
    { input: Meeting, set: null, then: { leaves: [meeting(), heard()], says: says(null) } },
    { input: Policy, set: null, then: noLimit },
    off.missing,
  ],
  notGoodEnough: [
    { input: DecisionRecord, set: { reasons: undefined }, when: "the question gives no reasons", then: { leaves: [meeting(), heard(500, [])], says: says() } },
    { input: Invoice, set: { due_date: undefined }, when: "the bills do not say when they are due", then: { leaves: [meeting({ cafeFirst: true }), heard()], says: says(1000, LARGEST) } },
    { input: Payment, set: { invoice: undefined }, when: "the receipts name no bill", then: { leaves: [meeting(), heard()], says: says() } },
    { input: Meeting, set: { agenda: [{ id: "test-bill-8", title: "TEST-108, test-club", status: "done", result: "Send a reminder" }] }, when: "a step from last time has no owner", then: { leaves: [meeting(), heard()], says: says() } },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit", then: noLimit },
    off.notGoodEnough,
  ],
  // The meeting is closed, so its agenda and minutes stand whatever changes after it.
  changed: [
    { input: DecisionRecord, set: { question: "Do we take back the two late test benches of bill TEST-107?" }, then: { leaves: [], says: says() } },
    { input: Invoice, set: { due_date: "2026-02-10" }, then: { leaves: [], says: says(1000, LARGEST) } },
    { input: Payment, set: { amount: usd(700) }, then: { leaves: [], says: says(700) } },
    { input: Meeting, set: { closed_at: "2026-02-13T10:30:00Z" }, then: { leaves: [], says: says(1500) } },
    { input: Policy, set: { limits: [{ id: "loss", name: "Most given up on one late account without asking", amount: usd(800) }] }, then: { leaves: [heard(800)], says: says() } },
    off.changed,
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" }, then: { leaves: [meeting({ linked: false })], says: says() } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: says(1000, []) } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [meeting(), heard()], says: says(0) } },
    { input: Meeting, set: { status: "abandoned" }, then: { leaves: [meeting(), heard()], says: says(null) } },
    { input: Policy, set: { status: "retired" }, then: noLimit },
    off.takenBack,
  ],
};
