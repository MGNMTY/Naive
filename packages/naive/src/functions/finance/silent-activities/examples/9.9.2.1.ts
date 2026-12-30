// 9.9.2.1: the workshop billed a test delivery without tax. Whether the tax falls on it is a question for the founder.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const COST = "The tax each option would cost";
const ASKED = "How does the test business deal with tax in 2026 in US-TX?", LAW = "Test Tax Code section 151", ANSWER = "Use only reliefs the law plainly gives";
const strategy = rec(DecisionRecord, {
  id: "tax-strategy-2026", question: ASKED, status: "decided", answer: ANSWER, decided_at: "2026-01-10T10:00:00Z", decided_by: "test-founder",
  provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-01-10T10:00:00Z", phase: "beachhead" },
});
const lines = (value: number) => [{ account: "test-receivables", debit: { value, currency: "USD" } }, { account: "test-delivery-income", credit: { value, currency: "USD" } }];
const entry = rec(JournalEntry, { id: "test-delivery", status: "issued", entry_date: "2026-02-18", period: "2026-02", memo: "Delivery of twelve test benches", explanation: "Billed on its own line, and the test buyer could have collected them", lines: lines(300) });
const registration = rec(TaxRegistration, { id: "test-sales-tax", status: "active", tax_scheme: "sales-and-use", scheme_name: "Test sales tax", jurisdiction: "US-TX", rate_percent: 8 });
const duty = rec(Obligation, { id: "test-sales-tax-return", title: "Test sales tax return", kind: "tax", authority: "Test Comptroller", basis: LAW, recurrence: "monthly", due_date: "2026-03-20", prep_days: 5, owner: "test-founder", cure: "late-fee", status: "upcoming" });

interface Facts { readonly chose?: string; readonly amount?: number; readonly rate?: number; readonly tax?: number; readonly due?: string | null }
const question = ({ chose = ANSWER, amount = 300, rate = 8, tax = 24, due = "2026-03-20" }: Facts = {}): Rec => rec(DecisionRecord, {
  id: "tax-question-test-delivery", question: "Does Test sales tax fall on this: Delivery of twelve test benches?", status: "open", ...(due ? { due: `${due}T00:00:00Z` } : {}),
  candidates: [
    { id: "taxed", label: "Treat the delivery as taxed", why: `It costs ${tax} USD, which is ${rate} percent of ${amount}${due ? `, and it is the safe reading of ${LAW}` : ""}`, proposed_by: { kind: "agent", id: "finance-agent" } },
    { id: "not-taxed", label: "Treat the delivery as a service of its own", why: "It costs nothing now, and the tax with a late fee if the authority disagrees", proposed_by: { kind: "agent", id: "finance-agent" } },
  ],
  reasons: [
    { claim: "Billed on its own line, and the test buyer could have collected them", kind: "for", citations: [{ ref: "finance/journal/test-delivery.json" }] },
    { claim: `Asked "${ASKED}", the founder chose: ${chose}`, kind: "against", citations: [{ ref: "decisions/tax-strategy-2026.decision.json" }] },
    ...(due ? [{ claim: `${LAW} taxes what is sold with the goods`, kind: "against" as const, citations: [{ ref: "legal/obligations/test-sales-tax-return.json" }] }] : []),
  ],
});
const result = (f: Facts, taxed = 24): Result => ({ leaves: [question(f)], says: { [COST]: { "test-delivery": { taxed, "not-taxed": 0 } } } });
const chose = "Take the safe reading wherever the law is unclear";

export const example: Example = {
  business: [strategy, entry, registration, duty],
  then: result({}),
  missing: [{ input: JournalEntry, set: null }, { input: TaxRegistration, set: null }, { input: Obligation, set: null }, { input: DecisionRecord, set: null }],
  notGoodEnough: [
    { input: JournalEntry, set: { explanation: undefined }, when: "the entry does not say what it was for" },
    { input: TaxRegistration, set: { rate_percent: undefined }, when: "the registration gives no rate" },
    { input: Obligation, set: { due_date: "2026-01-20" }, when: "its date has passed and nobody has said whether it was met" },
    { input: DecisionRecord, set: { answer: null }, when: "the strategy does not say how far the business may go" },
  ],
  changed: [
    { input: JournalEntry, set: { lines: lines(500) }, then: result({ amount: 500, tax: 40 }, 40) },
    { input: TaxRegistration, set: { rate_percent: 10 }, then: result({ rate: 10, tax: 30 }, 30) },
    { input: Obligation, set: { due_date: "2026-03-25" }, then: result({ due: "2026-03-25" }) },
    { input: DecisionRecord, set: { answer: chose }, then: result({ chose }) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [], says: { [COST]: {} } } },
    { input: TaxRegistration, set: { status: "retired" } },
    { input: Obligation, set: { status: "not-applicable" }, then: result({ due: null }) },
    { input: DecisionRecord, set: { status: "withdrawn" } },
  ],
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "taxed", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: JournalEntry, change: { lines: lines(500) }, leaves: [],
  }],
};
