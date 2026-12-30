// 9.2.5.2: a customer says one line of a bill is wrong. The question sets out each way to settle it, with its amount.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const CHANGE = "How much the bill would change, and what the customer would then owe";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(3700) }, { description: "Test delivery", line_amount: usd(300) }], payable_amount: usd(4000),
});
const complaint = rec(SupportCase, { id: "test-case-3", opened: "2026-02-18T09:00:00Z", channel: "email", kind: "complaint", customer: "test-cafe", summary: "The test delivery was promised free of charge", reason: "billing", status: "open", root_cause: "The seller promised free delivery and the bill did not follow" });
const policy = rec(Policy, {
  id: "test-late-policy", status: "approved", title: "Test policy on bills we change", topic: "treasury", purpose: "Say when a bill is changed", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "mistake", text: "Take back what we billed by mistake" }],
  limits: [{ id: "give-back", name: "Most given back on one bill without asking", amount: usd(500) }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
const CAUSE = "The seller promised free delivery and the bill did not follow", RULE = "Take back what we billed by mistake";
type Said = { readonly benches?: number; readonly letGo?: boolean; readonly cause?: string; readonly rule?: boolean; readonly limit?: number | null };
const question = ({ benches = 3700, letGo = false, cause = CAUSE, rule = true, limit = 500 }: Said = {}): Rec => rec(DecisionRecord, {
  id: "adjust-test-bill-7", status: "open", decides: { path: "finance/invoices/test-bill-7.json" },
  question: letGo ? "Was bill TEST-107 wrong all the same, now that test-cafe has let its complaint go?" : "What do we do about bill TEST-107, where test-cafe says: The test delivery was promised free of charge?",
  candidates: [["as-it-is", `Leave the bill at ${benches + 300} USD`], ["without-line-1", `Take Twelve test benches off the bill, ${benches} USD`], ["without-line-2", "Take Test delivery off the bill, 300 USD"]].map(([id = "", label = ""]) => ({ id, label, proposed_by: { kind: "agent" as const, id: "finance-agent" } })),
  reasons: [
    { claim: `Customer service found: ${cause}`, kind: "for" },
    ...(rule ? [{ claim: `The policy says: ${RULE}`, kind: "for" as const }] : []),
    ...(limit === null ? [] : [{ claim: `The policy lets us give back ${limit} USD without asking`, kind: "context" as const }]),
  ],
  provenance: { drafted_by: { kind: "agent" } },
});
const says = (benches = 3700, off = 0) => ({ [CHANGE]: { "as-it-is": { change: 0, owes: benches + 300 - off }, "without-line-1": { change: -benches, owes: 300 - off }, "without-line-2": { change: -300, owes: benches - off } } });
const noPolicy = { leaves: [question({ rule: false, limit: null })], says: says() }, OTHER = "The driver told the cafe that delivery was free";

const off = givenUpOn("test-bill-7", { leaves: [question()], says: says() }, { leaves: [], says: says(3700, 500) });

export const example: Example = {
  business: [bill, complaint, policy, givenUp("test-cafe")],
  then: { leaves: [question()], says: says() },
  missing: [{ input: Invoice, set: null }, { input: SupportCase, set: null }, { input: Policy, set: null, then: noPolicy }, off.missing],
  notGoodEnough: [
    { input: Invoice, set: { payable_amount: usd(4200) }, when: "the lines of the bill do not add up to the amount due" },
    { input: SupportCase, set: { root_cause: undefined }, when: "nobody has found out why the customer is right or wrong" },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit", then: { leaves: [question({ limit: null })], says: says() } },
    off.notGoodEnough,
  ],
  changed: [
    { input: Invoice, set: { payable_amount: usd(4200), lines: [{ description: "Twelve test benches", line_amount: usd(3900) }, { description: "Test delivery", line_amount: usd(300) }] }, then: { leaves: [question({ benches: 3900 })], says: says(3900) } },
    { input: SupportCase, set: { root_cause: OTHER }, then: { leaves: [question({ cause: OTHER })], says: says() } },
    { input: Policy, set: { limits: [{ id: "give-back", name: "Most given back on one bill without asking", amount: usd(200) }] }, then: { leaves: [question({ limit: 200 })], says: says() } },
    off.changed,
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" } },
    { input: SupportCase, set: { status: "closed" }, then: { leaves: [question({ letGo: true })], says: says() } },
    { input: Policy, set: { status: "retired" }, then: noPolicy },
    off.takenBack,
  ],
  answered: [{ record: DecisionRecord, set: { status: "decided", answer: "without-line-2", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: SupportCase, change: { root_cause: OTHER }, leaves: [] }],
};
