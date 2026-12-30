// 9.6.1.9: a supplier asks when its bill is paid, part of it has been, and the answer goes to whoever keeps exchanges.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const OWED = "What is still owed on the bill after the payments made";
const usd = (value: number) => ({ value, currency: "USD" });
const QUESTION = "When will you pay bill TT-19?";
const told = (answer: string, name = "Test Timber", question = QUESTION): Rec => rec(Request, {
  id: requestIdFor(Interaction, { type: Interaction, id: "test-question" }), wants: "interaction", about: `${name} asked: ${question} It was told: ${answer}`, from: "9.6.1.9", basis: ["interaction/test-question", "invoice/test-bill"], raised: "2026-03-02", status: "requested",
});
const then = (request: Rec, owed: number | null = 600): Result => ({ leaves: [request], says: { [OWED]: owed === null ? null : { "test-bill": owed } } });
const PAID = "400 USD left on 2026-02-20 under TEST-E2E-7", first = then(told(`${PAID}, and the rest is due on 2026-03-15.`));
const later = then(told(`${PAID}, and the rest is due on 2026-03-31.`));

export const example: Example = {
  business: [
    rec(Interaction, { id: "test-question", kind: "email", direction: "inbound", party: "test-timber-company", about: QUESTION, happened_at: "2026-03-01T14:00:00Z" }),
    rec(Invoice, { id: "test-bill", status: "issued", direction: "received", supplier: "test-timber", invoice_number: "TT-19", issue_date: "2026-02-13", due_date: "2026-03-15", currency: "USD", lines: [{ description: "Test planks", line_amount: usd(1000) }], payable_amount: usd(1000) }),
    rec(Payment, { id: "test-part-payment", direction: "outgoing", kind: "payment", status: "fulfilled", invoice: "test-bill", amount: usd(400), value_date: "2026-02-20", end_to_end_id: "TEST-E2E-7" }),
    rec(Supplier, { id: "test-timber", name: "Test Timber", party: "test-timber-company", supplies: ["Test planks"], status: "approved" }),
  ],
  then: first,
  missing: [Interaction, Invoice, Payment, Supplier].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: Interaction, set: { about: "When do you pay us?" }, when: "the question names no bill" },
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date", then: then(told(`${PAID}, and the day for the rest is being checked.`)) },
    { input: Payment, set: { end_to_end_id: undefined }, when: "the payment has no reference" },
    { input: Supplier, set: { party: undefined }, when: "it is not clear that whoever asked speaks for the supplier" },
  ],
  changed: [
    { input: Interaction, set: { about: "How much is still open on bill TT-19?" }, then: then(told(`${PAID}, and 600 USD is due on 2026-03-15.`, undefined, "How much is still open on bill TT-19?")) },
    { input: Invoice, set: { due_date: "2026-03-31" }, then: later },
    { input: Payment, set: { end_to_end_id: "TEST-E2E-9" }, then: then(told("400 USD left on 2026-02-20 under TEST-E2E-9, and the rest is due on 2026-03-15.")) },
    { input: Supplier, set: { name: "Test Timber and Sons" }, then: then(told(`${PAID}, and the rest is due on 2026-03-15.`, "Test Timber and Sons")) },
  ],
  takenBack: [
    { input: Interaction, set: null },
    { input: Invoice, set: { status: "void" }, then: then(told("the bill was cancelled."), null) },
    { input: Payment, set: { returned: { on: "2026-02-24", reason: "The test bank sent it back" } }, then: then(told("the bank sent the 400 USD under TEST-E2E-7 back on 2026-02-24, so 1000 USD is due on 2026-03-15 once a person has checked the account."), 1000) },
    { input: Supplier, set: { status: "retired" }, then: first },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: Invoice, change: { due_date: "2026-03-31" }, leaves: [] }],
};
