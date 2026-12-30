// 9.2.5.4: sales and delivery talk over a disputed bill. A person says what was said, and the open question gains their reasons.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COMES_TO = "What the bill comes to after each way of settling it";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(3700) }, { description: "Test delivery", line_amount: usd(300) }], payable_amount: usd(4000),
});
const complaint = rec(SupportCase, { id: "test-case-3", opened: "2026-02-18T09:00:00Z", channel: "email", kind: "complaint", customer: "test-cafe", summary: "The test delivery was promised free of charge", reason: "billing", status: "open", root_cause: "The seller promised free delivery and the bill did not follow" });
type Reasons = NonNullable<DecisionRecord["reasons"]>;
const FIRST: Reasons = [{ claim: "Take back what we billed by mistake", kind: "for" }];
const decision = (reasons: Reasons): Rec => rec(DecisionRecord, {
  id: "adjust-test-bill-7", question: "What do we do about bill TEST-107?", status: "open", decides: { path: "finance/invoices/test-bill-7.json" }, reasons, provenance: { drafted_by: { kind: "agent" } },
  candidates: [["as-it-is", "Leave the bill as it is"], ["without-line-2", "Take Test delivery off the bill"]].map(([id = "", label = ""]) => ({ id, label, proposed_by: { kind: "agent" as const } })),
});
const PROMISE = "I told the cafe that delivery was free on the first order", COST = "The van cost us 120 USD, so we lose little", CAUSE = "The seller promised free delivery and the bill did not follow";
const heard = (cause = CAUSE): Rec => decision([...FIRST, { claim: `Sales said: ${PROMISE}`, kind: "for" }, { claim: `Delivery said: ${COST}`, kind: "for" }, { claim: `Customer service found: ${cause}`, kind: "for" }]);
const meeting = rec(Meeting, {
  id: "disputed-test-bill-7", title: "Disputed bill TEST-107", goal: "Agree how to settle the disputed bill", outcome_expected: ["An answer on the bill, with its reasons"], called_by: "finance-agent",
  attendees: [{ id: "test-seller", kind: "person" }, { id: "test-maker", kind: "person" }], status: "closed", opened_at: "2026-03-02T08:30:00Z", closed_at: "2026-03-02T08:35:00Z",
  agenda: [{ id: "test-bill-7", title: "The test delivery was promised free of charge", status: "done", owner: "test-maker", result: COST, decisions: ["adjust-test-bill-7"] }],
  minutes: [{ at: "2026-03-02T08:30:00Z", by: "test-seller", item: "test-bill-7", text: PROMISE }, { at: "2026-03-02T08:35:00Z", by: "test-maker", item: "test-bill-7", text: COST }],
  outcome: { reached: "yes", summary: "1 of 1 bills has a next step and an owner" },
});
const says = (all = 4000) => ({ [COMES_TO]: { "as-it-is": all, "without-line-2": all - 300 } });
const OTHER = "The driver told the cafe that delivery was free";

export const example: Example = {
  business: [bill, complaint, decision(FIRST)],
  then: { leaves: [meeting, heard()], says: says() },
  missing: [Invoice, SupportCase, DecisionRecord].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: Invoice, set: { payable_amount: usd(4200) }, when: "the lines of the bill do not add up to the amount due" },
    { input: SupportCase, set: { root_cause: undefined }, when: "nobody has found out why the customer is right or wrong" },
    { input: DecisionRecord, set: { candidates: undefined }, when: "the question puts no way to settle the bill forward" },
  ],
  // The meeting is closed, so what was said stands whatever changes after it.
  changed: [
    { input: Invoice, set: { payable_amount: usd(4200), lines: [{ description: "Twelve test benches", line_amount: usd(3900) }, { description: "Test delivery", line_amount: usd(300) }] }, then: { leaves: [], says: says(4200) } },
    { input: SupportCase, set: { root_cause: OTHER }, then: { leaves: [heard(OTHER)], says: says() } },
    { input: DecisionRecord, set: { question: "Do we take the test delivery off bill TEST-107?" }, then: { leaves: [], says: says() } },
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" } },
    { input: SupportCase, set: { status: "closed" }, then: { leaves: [meeting, heard()], says: says() } },
    { input: DecisionRecord, set: { status: "withdrawn" } },
  ],
};
