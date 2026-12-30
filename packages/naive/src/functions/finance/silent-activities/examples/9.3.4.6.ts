// 9.3.4.6: the statement for 2025 is approved. The law wants a yearly report by the end of April, and one investor is owed a copy.
import { requestIdFor, type About } from "../../../../engine/program/request-id.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const MOVES = "How the main figures moved from the earlier period";
const usd = (value: number) => ({ value, currency: "USD" });
const sales = (value: number) => ({ figures: [{ line: "Sales", amount: usd(value), prior_amount: usd(10000), explanation: "Two test shops opened" }] });
const statement = rec(FinancialStatement, { id: "test-year-statement", kind: "profit-or-loss", status: "approved", period_start: "2025-01-01", period_end: "2025-12-31", currency: "USD", entity: "test-business", ...sales(12000) });
const duty = rec(Obligation, { id: "test-yearly-report", title: "Test yearly report", kind: "report", authority: "Test Companies Office", basis: "Test Companies Act, section 12", recurrence: "annual", due_date: "2026-04-30", prep_days: 30, owner: "test-founder", status: "upcoming" });
const founder = { id: "test-founder", name: "Test Founder", kind: "founder" as const }, held = { holder: "test-founder", class: "ordinary", amount: 800 };
const holders = (kind: "investor" | "employee") => ({ holders: [founder, { id: "test-holder", name: "Test Holder", kind }], grants: [held, { holder: "test-holder", class: "ordinary", amount: 200 }] });
const ownership = rec(Ownership, { updated: "2025-12-31", unit: "shares", classes: [{ id: "ordinary", name: "Test ordinary shares", kind: "common", rights: ["information"] }], ...holders("investor") });
const risk = rec(Risk, { id: "test-kiln-risk", title: "The test kiln fails", cause: "It is old", consequence: "No test mugs for a month", category: "operational", owner: "test-founder", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 500, high: 2000, currency: "USD", source: "Test repair bills" }, treatment: "reduce", status: "open", review_date: "2026-06-01" });
const request = (wanted: RecordHandle, subject: About, about: string, basis: string[]): Rec => rec(Request, { id: requestIdFor(wanted, subject, "2025-12-31"), wants: wanted.id, about, from: "9.3.4.6", basis, raised: "2026-03-02", status: "requested" });
const file = (day: string, risks: string): Rec => request(Filing, { type: Obligation, id: "test-yearly-report" }, `Sign Test yearly report for the period to 2025-12-31 and file it with Test Companies Office by ${day}.${risks}`, ["test-yearly-report", "test-year-statement"]);
const send = (kind: string): Rec => request(StakeholderUpdate, { type: Ownership, id: "ownership" }, `Approve the report for 2025-01-01 to 2025-12-31 and send it to each ${kind} who holds Test ordinary shares.`, ["test-year-statement"]);
const KILN = " It names this risk: The test kiln fails.";
const says = { [MOVES]: { Sales: { money: 2000, percent: 20 } } }, later = { due_date: "2026-05-31" };

export const example: Example = {
  business: [statement, duty, ownership, risk],
  then: { leaves: [file("2026-04-30", KILN), send("investor")], says },
  missing: [{ input: FinancialStatement, set: null }, { input: Obligation, set: null }, { input: Ownership, set: null }, { input: Risk, set: null }],
  notGoodEnough: [
    { input: FinancialStatement, set: { status: "in-review" }, when: "the statement is not approved" },
    { input: Obligation, set: { due_date: "2025-04-30" }, when: "the date on the duty has passed" },
    { input: Ownership, set: { grants: [held, { holder: "test-unknown", class: "ordinary", amount: 200 }] }, when: "a holding names a holder who is not on the list" },
    { input: Risk, set: { review_date: "2025-06-01" }, when: "nobody has looked at the risk since its review day" },
  ],
  changed: [
    { input: FinancialStatement, set: sales(13000), then: { leaves: [], says: { [MOVES]: { Sales: { money: 3000, percent: 30 } } } } },
    { input: Obligation, set: later, then: { leaves: [file("2026-05-31", KILN)], says } },
    { input: Ownership, set: holders("employee"), then: { leaves: [send("employee")], says } },
    { input: Risk, set: { title: "The test kiln has failed" }, then: { leaves: [file("2026-04-30", " It names this risk: The test kiln has failed.")], says } },
  ],
  takenBack: [
    { input: FinancialStatement, set: { status: "retired" } },
    { input: Obligation, set: { status: "not-applicable" }, then: { leaves: [send("investor")], says } },
    { input: Ownership, set: { holders: [founder], grants: [held] }, then: { leaves: [file("2026-04-30", KILN)], says } },
    { input: Risk, set: { status: "closed" }, then: { leaves: [file("2026-04-30", ""), send("investor")], says } },
  ],
  // Whoever took the filing on works from the duty itself, so the new date reaches them there.
  answered: [{ record: Request, set: { status: "approved" }, input: Obligation, change: later, leaves: [] }],
};
