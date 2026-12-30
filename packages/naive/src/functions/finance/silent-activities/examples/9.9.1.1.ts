// 9.9.1.1: a test workshop taxed on its sales in one state. It asks the founder how to deal with tax, and asks for the policy that follows.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const PLACES = "Every place that taxes the business, for which tax, and what ties the business to it";
const TIE = "The test workshop in Austin", MOVED = "The test workshop, now in Tulsa";
const registration = rec(TaxRegistration, { id: "test-sales-tax", status: "active", tax_scheme: "sales-and-use", scheme_name: "Test sales tax", jurisdiction: "US-TX", rate_percent: 8, nexus: [{ kind: "premises", detail: TIE, since: "2025-09-01" }] });
const duty = rec(Obligation, { id: "test-sales-tax-return", title: "Test sales tax return", kind: "tax", authority: "Test Comptroller", basis: "Test Tax Code section 151", recurrence: "monthly", due_date: "2026-03-20", prep_days: 5, owner: "test-founder", status: "upcoming" });
const bench = rec(Product, { id: "test-bench", name: "Test bench", description: "A bench made to order for a test", status: "live", offering: "product", market: { customer: "b2b", segment: "test schools", geography: "Texas" } });
const owners = rec(Ownership, {
  updated: "2026-01-05", unit: "shares", classes: [{ id: "common", kind: "common" }],
  holders: [{ id: "test-founder", name: "Test Founder", kind: "founder" }], grants: [{ holder: "test-founder", class: "common", amount: 1000 }],
});

interface Facts { readonly place?: string | null; readonly tie?: string; readonly basis?: string | null; readonly sold?: string | null; readonly unit?: string }
const strategy = ({ place = "US-TX", tie = TIE, basis = "Test Tax Code section 151", sold = "Texas", unit = "shares" }: Facts = {}): Rec => rec(DecisionRecord, {
  id: "tax-strategy-2026", status: "open",
  question: place ? `How does the business deal with tax in 2026 in ${place} (sales-and-use)?` : "How does the business deal with tax in 2026, with no tax registration in force?",
  candidates: [
    { id: "plain-reliefs", label: "Pay what is owed and use only reliefs the law plainly gives", why: `The business is held in ${unit}, so it pays tax on its own profit${sold ? `, and it sells in ${sold}` : ""}`, proposed_by: { kind: "agent", id: "finance-agent" } },
    { id: "tested-reliefs", label: "Also use reliefs an adviser thinks will stand", why: place ? `${tie} is one place to defend, so the cost of an adviser stays small` : "No place taxes it today, so little is at risk", proposed_by: { kind: "agent", id: "finance-agent" } },
  ],
  reasons: [
    ...(place ? [{ claim: `${tie} ties the business to ${place}, which takes 8 percent of each sale`, kind: "context" as const, citations: [{ ref: "finance/tax-registrations/test-sales-tax.json" }] }] : []),
    ...(basis ? [{ claim: `${basis} is plain, so there is little to gain from a bold reading`, kind: "for" as const, citations: [{ ref: "legal/obligations/test-sales-tax-return.json" }] }] : []),
  ],
});
const policy = (place: string | null = "US-TX", owed = true): Rec => rec(Request, {
  id: requestIdFor(Policy, { type: DecisionRecord, id: "tax-strategy-2026" }), wants: "policy", from: "9.9.1.1", raised: "2026-03-02", status: "requested",
  about: `Write down the tax policy that follows from the answer to tax-strategy-2026 once it is given: what the business will and will not do to lower its tax, how much tax risk it accepts, and who answers for tax.${place ? ` It covers ${place} (sales-and-use).` : ""}${owed ? " Today test-founder answers for the tax duties." : ""}`,
  basis: [...(owed ? ["obligation/test-sales-tax-return"] : []), ...(place ? ["tax-registration/test-sales-tax"] : [])],
});
const places = (place: string, tie: string) => ({ [PLACES]: { "test-sales-tax": { place, tax: "sales-and-use", ties: [tie] } } });
const both = (f: Facts): Result => ({ leaves: [strategy(f), policy()], says: places("US-TX", TIE) });
const move = { jurisdiction: "US-OK", nexus: [{ kind: "premises", detail: MOVED, since: "2026-02-15" }] };
const moved = [strategy({ place: "US-OK", tie: MOVED }), policy("US-OK")] as const;

export const example: Example = {
  business: [registration, duty, bench, owners],
  then: both({}),
  missing: [{ input: TaxRegistration, set: null }, { input: Obligation, set: null }, { input: Product, set: null }, { input: Ownership, set: null }],
  notGoodEnough: [
    { input: TaxRegistration, set: { nexus: undefined }, when: "nothing says what ties the business to the place" },
    { input: Obligation, set: { due_date: "2025-12-20" }, when: "its date has passed and nobody has said whether it was met" },
    { input: Product, set: { market: undefined }, when: "nothing says where it is sold" },
    { input: Ownership, set: { unit: "percent" }, when: "a split in percent can be a partnership or no legal form at all" },
  ],
  changed: [
    { input: TaxRegistration, set: move, then: { leaves: moved, says: places("US-OK", MOVED) } },
    { input: Obligation, set: { basis: "Test Tax Code section 152" }, then: both({ basis: "Test Tax Code section 152" }) },
    { input: Product, set: { market: { customer: "b2b", segment: "test schools", geography: "Texas and Oklahoma" } }, then: both({ sold: "Texas and Oklahoma" }) },
    { input: Ownership, set: { unit: "units" }, then: both({ unit: "units" }) },
  ],
  takenBack: [
    { input: TaxRegistration, set: { status: "retired" }, then: { leaves: [strategy({ place: null }), policy(null)], says: { [PLACES]: {} } } },
    { input: Obligation, set: { status: "not-applicable" }, then: { leaves: [strategy({ basis: null }), policy("US-TX", false)], says: places("US-TX", TIE) } },
    { input: Product, set: { status: "retired" }, then: both({ sold: null }) },
    { input: Ownership, set: null },
  ],
  // An answer or a yes stands. The one still open beside it names the new place, so the move is not lost.
  answered: [
    {
      record: DecisionRecord, set: { status: "decided", answer: "plain-reliefs", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
      input: TaxRegistration, change: move, leaves: [moved[1]],
    },
    { record: Request, set: { status: "approved" }, input: TaxRegistration, change: move, leaves: [moved[0]] },
  ],
};
