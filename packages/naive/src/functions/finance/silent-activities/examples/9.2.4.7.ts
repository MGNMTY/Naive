// 9.2.4.7: a customer broke a signed arrangement to pay. The question is which of four routes the business takes.
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OWED = "What is still owed, before interest and charges", PAID = "What the customer has paid so far and when they last paid";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD", contract: "test-arrangement",
  lines: [{ description: "Twelve test benches", line_amount: usd(4000) }], payable_amount: usd(4000),
});
const paid = (id: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-7", value_date, requested_execution_date: value_date, amount: usd(amount), money_account: "test-account" });
const TERM = { id: "rest", kind: "obligation", text: "Pay the rest of the bill", on: "them", due: "2026-03-01" } as const;
const arrangement = rec(Contract, { id: "test-arrangement", status: "issued", title: "Test arrangement to pay bill TEST-107", counterparty: "test-cafe-llc", contract_type: "other", our_role: "seller", terms: [TERM], signed_on: "2026-02-21", document: "test-drawer/arrangement.pdf" });
const policy = rec(Policy, {
  id: "test-late-policy", status: "approved", title: "Test policy on late payers", topic: "treasury", purpose: "Say what happens when a customer pays late", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "claim", text: "Look at the proof before choosing" }],
  limits: [{ id: "loss", name: "Most given up on one debt without asking", amount: usd(500) }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
type Said = { readonly owed?: number; readonly paid?: number; readonly due?: string | null; readonly copy?: string | null; readonly loss?: number | null };
/** `due` is the day the broken term fell due, or null when no arrangement stands. */
const question = ({ owed = 2500, paid: got = 1500, due = "2026-03-01", copy = "test-drawer/arrangement.pdf", loss = 500 }: Said = {}): Rec => rec(DecisionRecord, {
  id: "default-test-bill-7", status: "open", decides: { path: "finance/invoices/test-bill-7.json" },
  question: due === null ? "What do we do about bill TEST-107, which test-cafe did not pay?" : "What do we do about Test arrangement to pay bill TEST-107, which test-cafe did not keep?",
  options: ["Agree new terms", "Use a lawyer or agency", loss === null ? "Settle for less" : `Settle for less, giving up at most ${loss} USD`, "Give up the debt"],
  reasons: [
    { claim: due === null ? `${owed} USD has been owed since 2026-02-10` : `${owed} USD is still owed, and the last day to pay it was ${due}`, kind: "for" },
    got ? { claim: `The customer has paid ${got} USD, the last of it on 2026-02-20`, kind: "against" } : { claim: "No payment has stayed in the bank", kind: "for" },
    ...(due === null ? [] : [copy === null ? { claim: "The signed copy is missing, so the proof is weaker", kind: "against" as const } : { claim: `The signed copy is in ${copy}`, kind: "for" as const }]),
  ],
  provenance: { drafted_by: { kind: "agent" } },
});
const says = (owed = 2500, got = 1500) => ({ [OWED]: { "test-bill-7": owed }, [PAID]: { paid: got, last: got ? "2026-02-20" : null } });
const noLimit = { leaves: [question({ loss: null })], says: says() };

const off = givenUpOn("test-bill-7", { leaves: [question()], says: says() }, { leaves: [question({ owed: 2000 })], says: says(2000) });

export const example: Example = {
  business: [arrangement, bill, paid("test-receipt-1", "2026-02-14", 500), paid("test-receipt-2", "2026-02-20", 1000), policy, givenUp("test-cafe")],
  then: { leaves: [question()], says: says() },
  missing: [{ input: Contract, set: null }, { input: Invoice, set: null }, { input: Payment, set: null }, { input: Policy, set: null, then: noLimit }, off.missing],
  notGoodEnough: [
    { input: Contract, set: { document: undefined }, when: "nobody says where the signed copy is", then: { leaves: [question({ copy: null })], says: says() } },
    { input: Invoice, set: { status: "disputed" }, when: "the customer disputes the bill" },
    { input: Payment, set: { invoice: undefined }, when: "the receipts name no bill" },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit for a loss", then: noLimit },
    off.notGoodEnough,
  ],
  changed: [
    { input: Contract, set: { terms: [{ ...TERM, due: "2026-02-25" }] }, then: { leaves: [question({ due: "2026-02-25" })], says: says() } },
    { input: Invoice, set: { payable_amount: usd(4500) }, then: { leaves: [question({ owed: 3000 })], says: says(3000) } },
    { input: Payment, set: { amount: usd(1200) }, then: { leaves: [question({ owed: 1600, paid: 2400 })], says: says(1600, 2400) } },
    { input: Policy, set: { limits: [{ id: "loss", name: "Most given up on one debt without asking", amount: usd(300) }] }, then: { leaves: [question({ loss: 300 })], says: says() } },
    off.changed,
  ],
  takenBack: [
    { input: Contract, set: { status: "void" }, then: { leaves: [question({ due: null })], says: says() } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: { [OWED]: {}, [PAID]: { paid: 1500, last: "2026-02-20" } } } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [question({ owed: 4000, paid: 0 })], says: says(4000, 0) } },
    { input: Policy, set: { status: "retired" }, then: noLimit },
    off.takenBack,
  ],
  answered: [{ record: DecisionRecord, set: { status: "decided", answer: "Agree new terms", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: Payment, change: { amount: usd(1200) }, leaves: [] }],
};
