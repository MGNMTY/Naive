// 9.2.5.3: the business settled what it gives back on a disputed bill, so customer service is asked to tell the customer.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(3700) }, { description: "Test delivery", line_amount: usd(300) }], payable_amount: usd(4000),
});
const complaint = rec(SupportCase, { id: "test-case-3", opened: "2026-02-18T09:00:00Z", channel: "email", kind: "complaint", customer: "test-cafe", summary: "The test delivery was promised free of charge", reason: "billing", status: "open", root_cause: "The seller promised free delivery and the bill did not follow" });
const decision = rec(DecisionRecord, {
  id: "adjust-test-bill-7", question: "What do we do about bill TEST-107?", decides: { path: "finance/invoices/test-bill-7.json" }, status: "decided", answer: "Take the test delivery off the bill, 300 USD", decided_at: "2026-02-27T10:00:00Z", decided_by: "test-founder",
  reasons: [{ claim: "The seller promised free delivery", kind: "for" }], provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-02-27T10:00:00Z", phase: "beachhead" },
});
const FREE = "The test delivery was promised free of charge", OFFER = "Take the test delivery off the bill, 300 USD", HALF = "Take half of the test delivery off the bill, 150 USD", LATE = "The test delivery was promised free of charge, and it came a week late";
const asked = (about: string): Rec => rec(Request, {
  id: requestIdFor(SupportCase, { type: SupportCase, id: "test-case-3" }), wants: "support-case", from: "9.2.5.3", raised: "2026-03-02", status: "requested", basis: ["decision-record/adjust-test-bill-7", "support-case/test-case-3", "invoice/test-bill-7"], about,
});
const offer = (what = OFFER, said = FREE, amount = 4000) => ({ leaves: [asked(`Answer the customer, who said: ${said}. The bill is TEST-107, for ${amount} USD. We offer: ${what}. Our reasons: The seller promised free delivery.`)], says: {} });

export const example: Example = {
  business: [decision, complaint, bill],
  then: offer(),
  missing: [DecisionRecord, SupportCase, Invoice].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: DecisionRecord, set: { answer: undefined }, when: "the decision does not say what is offered" },
    { input: SupportCase, set: { status: "waiting-on-customer" }, when: "customer service asked the customer what exactly is wrong and has no answer yet" },
    { input: Invoice, set: { invoice_number: undefined }, when: "the bill has no number to name it by" },
  ],
  changed: [
    { input: DecisionRecord, set: { answer: HALF }, then: offer(HALF) },
    { input: SupportCase, set: { summary: LATE }, then: offer(OFFER, LATE) },
    { input: Invoice, set: { payable_amount: usd(4200) }, then: offer(OFFER, FREE, 4200) },
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" } },
    { input: SupportCase, set: { status: "closed" } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [asked(`Answer the customer, who said: ${FREE}. Bill TEST-107 was cancelled, so nothing is owed on it.`)], says: {} } },
  ],
  // An offer that customer service has taken up may already be with the customer, so it is kept.
  answered: [{ record: Request, set: { status: "approved" }, input: DecisionRecord, change: { answer: HALF }, leaves: [] }],
};
