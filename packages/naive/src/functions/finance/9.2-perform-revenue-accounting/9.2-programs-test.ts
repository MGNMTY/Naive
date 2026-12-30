// The rules of 9.2 on businesses that are not the worked examples: two customers, two currencies, part payments, credit
// notes, payment plans, tax, a customer with several bills, and no records at all. Every amount expected here was worked
// out by hand.
//   node packages/naive/src/functions/finance/9.2-perform-revenue-accounting/9.2-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Program, Rec } from "../../../engine/program/program.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { Customer } from "../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { validateValue } from "../../../records/validate.ts";
import { rec, type Rec as Made } from "../silent-activities/what-an-activity-writes.ts";
import { program as credit } from "./9.2.1-process-customer-credit/program.ts";
import { questions as newCredit } from "./9.2.1-process-customer-credit/9.2.1.2-analyze-approve-new-account-applications/new-credit.ts";
import { figures as history } from "./9.2.1-process-customer-credit/9.2.1.3-analyze-credit-scoring-history/payment-history.ts";
import { questions as reviews } from "./9.2.1-process-customer-credit/9.2.1.5-review-existing-accounts/credit-review.ts";
import { wants as creditChanges } from "./9.2.1-process-customer-credit/9.2.1.7-reinstate-or-suspend-accounts-based-on-credit-policies/credit-request.ts";
import { program as billing } from "./9.2.2-invoice-customer/program.ts";
import { wants as details } from "./9.2.2-invoice-customer/9.2.2.1-maintain-customer-product-master-files/billing-details.ts";
import { program as receivable } from "./9.2.3-process-accounts-receivable-ar/program.ts";
import { program as collections } from "./9.2.4-manage-and-process-collections/program.ts";
import { questions as nextSteps } from "./9.2.4-manage-and-process-collections/9.2.4.2-analyze-delinquent-account-balances/next-step.ts";
import { refusePlan, wants as signedTerms } from "./9.2.4-manage-and-process-collections/9.2.4.3-correspond-negotiate-with-delinquent-accounts/new-terms.ts";
import { plans as weekly } from "./9.2.4-manage-and-process-collections/9.2.4.4-discuss-account-resolution-with-internal-parties/overdue-meeting.ts";
import { toPropose, wants as recoveries } from "./9.2.4-manage-and-process-collections/9.2.4.6-perform-recovery-workout/recovery.ts";
import { questions as defaults } from "./9.2.4-manage-and-process-collections/9.2.4.7-manage-default-accounts/broken-arrangement.ts";
import { program as adjustments } from "./9.2.5-manage-and-process-adjustments-deductions/program.ts";
import { questions as changes } from "./9.2.5-manage-and-process-adjustments-deductions/9.2.5.2-analyze-adjustments/bill-change.ts";
import { wants as answers } from "./9.2.5-manage-and-process-adjustments-deductions/9.2.5.3-correspond-negotiate-with-customer/answer-to-customer.ts";
import { plans as billTalks } from "./9.2.5-manage-and-process-adjustments-deductions/9.2.5.4-discuss-resolution-with-internal-parties/bill-meeting.ts";
import { requestOf } from "../asks-for-records.ts";
import { kept } from "../records-of-a-run.ts";
import { openParts } from "./receivables.ts";
import { says } from "../figures-and-words.ts";

const TODAY = "2026-06-15";
const money = (value: number, currency = "USD") => ({ value, currency });
/** The facts of a business. A record that does not fit its type fails here, because a rule would only pass it over. */
const facts = (...records: readonly Made[]): Facts => {
  const places = new Map<string, Rec[]>();
  for (const r of records) { const { status, stdout, stderr } = validateValue(r.record.schema ?? "", r.value); assert.equal(status, 0, `${r.record.id} ${r.id}: ${stdout}${stderr}`); }
  for (const r of records) places.set(placeOf(r.record), [...(places.get(placeOf(r.record)) ?? []), { id: r.id, value: r.value }]);
  return { today: TODAY, records: places, met: new Set(), verdicts: new Map() };
};
const bill = (id: string, customer: string, value: number, more: Partial<Invoice> = {}): Made => {
  const amount = more.payable_amount ?? money(value);
  return rec(Invoice, { id, direction: "issued", status: "issued", customer, invoice_number: id.toUpperCase(), issue_date: "2026-04-01", due_date: "2026-05-01", currency: amount.currency, lines: [{ description: "Work", line_amount: amount }], payable_amount: amount, ...more });
};
const paid = (id: string, value: number, on: string, invoice?: string, currency = "USD"): Made => rec(Payment, { id, direction: "incoming", kind: "payment", amount: money(value, currency), value_date: on, status: "fulfilled", ...(invoice ? { invoice } : {}) });
const decided = (id: string, question: string, answer: string, more: Partial<DecisionRecord> = {}): Made => rec(DecisionRecord, { id, question, answer, status: "decided", decided_at: "2026-06-01T10:00:00Z", decided_by: "ana", reasons: [{ claim: "They said so", kind: "for" }], ...more });
const policy = (id: string, title: string, limits: Policy["limits"], rules = ["Ask before giving more"]): Made =>
  rec(Policy, { id, status: "approved", title, topic: "treasury", purpose: "Say what is allowed", scope: "Every customer", owner: "ana", rules: rules.map((text, i) => ({ id: `r${i}`, text })), ...(limits ? { limits } : {}), effective_from: "2026-01-01", review_date: "2027-01-01" });

/** What an activity says about a business: its figures, and whether it opens and whether its check holds. */
const said = (p: Program, id: string, f: Facts): { readonly opens: boolean; readonly ok: boolean; readonly why: string; readonly figures: Readonly<Record<string, unknown>> } => {
  const a = p.activities[id];
  assert.ok(a && "holds" in a.entry && "check" in a.exit, `${id} is written`);
  const { ok, why } = a.exit.check(f), lines = why.split("\n").flatMap((l) => { const at = l.indexOf(": "); try { return [[l.slice(0, at), JSON.parse(l.slice(at + 2)) as unknown] as const]; } catch { return []; } });
  return { opens: a.entry.holds(f), ok, why, figures: Object.fromEntries(lines) };
};

const TWO = [bill("b1", "north", 1000), bill("b2", "south", 600, { due_date: "2026-06-30" }), bill("b3", "south", 200, { payable_amount: money(200, "EUR") })];

test("a number inside a longer one is another number", () => {
  assert.ok(says("Still owed: 500 USD.", "500 USD"));
  assert.ok(!says("Still owed: 1500 USD.", "500 USD"));
  assert.ok(!says("Still owed: 500.25 USD.", "500"));
});

test("a business with no records opens nothing", () => {
  for (const p of [credit, billing, receivable, collections, adjustments]) for (const [id, a] of Object.entries(p.activities)) {
    if (!Object.keys(a.tasks).length && !a.entry.reads.length) continue;
    assert.equal(a.entry.holds(facts()), false, id);
  }
});

test("9.2.1.2 asks about each new customer, holds the limit in its own currency and leaves an odd sale out", () => {
  const sale = (id: string, amount: number, currency: string, more: Partial<Opportunity> = {}): Made => rec(Opportunity, { id, title: `Sale ${id}`, account: "acme", pipeline_stage: "proposal", value: { amount, currency, cadence: "one-time" }, source: "inbound", created: "2026-05-01", ...more });
  const f = facts(rec(Party, { id: "acme", kind: "organization", name: "Acme", legal_name: "Acme Limited" }), policy("p", "Credit policy", [{ id: "new", name: "New customer", amount: money(500) }]),
    sale("s1", 800, "USD"), sale("s2", 800, "EUR"), sale("s3", 800, "USD", { account: "nobody" }), sale("s4", 100, "USD", { pipeline_stage: "lead" }), sale("s5", 100, "USD", { customer: "north" }));
  assert.deepEqual(newCredit(f).map((q) => [q.id, q.settled.options?.length]), [["credit-s1", 3], ["credit-s2", 2]]);
  const r = said(credit, "9.2.1.2", f);
  assert.deepEqual(r.figures, { "How far the sale is above or below the most the policy lets Naive grant": { s1: 300 } });
  assert.match(r.why, /Left out: .*s3/);
});

test("9.2.1.3 gives each customer a share", () => {
  const f = facts(...TWO, bill("b4", "north", 100, { status: "disputed" }), paid("p1", 400, "2026-04-20", "b1"), paid("p2", 600, "2026-05-11", "b1"), paid("p3", 200, "2026-04-30", "b3", "EUR"));
  assert.deepEqual(said(credit, "9.2.1.3", f).figures, {
    "How many days early or late the customer paid each bill": { b1: 10, b3: -1 },
    "The share of what they were billed that they paid on time": { north: 0.4, south: 1 },
  });
});

test("9.2.1.4 counts by month and size, and says which sales it cannot place", () => {
  const sale = (id: string, value: number | null, close?: string): Made => rec(Opportunity, { id, title: id, account: "acme", pipeline_stage: "qualified", ...(value === null ? {} : { value: { amount: value, currency: "USD", cadence: "one-time" } }), ...(close ? { expected_close: close } : {}), source: "inbound", created: "2026-05-01" });
  const f = facts(policy("p", "Credit policy", [{ id: "small", name: "Small", amount: money(500) }, { id: "large", name: "Large", amount: money(5000) }]), sale("a", 500, "2026-07-02"), sale("b", 501, "2026-07-20"), sale("c", 9000, "2026-08-01"), sale("d", null, "2026-08-01"), sale("e", 10));
  assert.deepEqual(Object.values(said(credit, "9.2.1.4", f).figures), [{ "2026-07": { small: 1, large: 1 }, "2026-08": { "over every limit": 1 } }, ["d", "e"]]);
});

test("9.2.1.5 reviews each customer once, keeps two currencies apart and holds back one who may have paid", () => {
  const f = facts(...TWO, paid("p1", 250, "2026-05-02", "b1"));
  assert.deepEqual(reviews(f).map((q) => q.id), ["credit-review-north-2026-06", "credit-review-south-2026-06"]);
  assert.deepEqual(said(credit, "9.2.1.5", f).figures["What the customer owes today and how much of it is late"], { USD: { north: { owes: 750, late: 750 }, south: { owes: 600, late: 0 } }, EUR: { south: { owes: 200, late: 200 } } });
  const loose = facts(...TWO, paid("p9", 750, "2026-05-20"));
  assert.deepEqual(reviews(loose).map((q) => q.id), ["credit-review-south-2026-06"], "the loose dollars may be north's, and never south's euros");
  const opened = facts(...TWO, rec(DecisionRecord, { id: "credit-review-north-2026-05", question: "What credit?", status: "open" }));
  assert.equal(reviews(opened)[0]?.id, "credit-review-north-2026-05", "last month's question still waits, so no second one is asked");
});

const entry = (id: string, value: number, kind?: JournalEntry["adjustment_kind"]): Made => rec(JournalEntry, { id, status: "issued", entry_date: "2026-05-30", source: "adjustment", source_record: "finance/invoices/b1", ...(kind ? { adjustment_kind: kind } : {}), lines: [{ account: "bad-debts", debit: money(value) }, { account: "receivables", customer: "north", credit: money(value) }] });
test("9.2.1.6 starts a month from what the month before left, with credit notes, write-offs and corrections taken off and this month left out", () => {
  const f = facts(bill("b1", "north", 1000), bill("b5", "north", 300, { issue_date: "2026-05-10", due_date: "2026-05-20" }), bill("n1", "north", 100, { kind: "credit-note", original_invoice: "b1", issue_date: "2026-05-15" }),
    paid("p1", 400, "2026-04-20", "b1"), paid("p2", 50, "2026-05-20", "b1"), paid("p3", 70, "2026-05-21"), paid("p4", 90, "2026-06-02", "b1"),
    bill("b6", "north", 9000, { issue_date: "2026-06-01" }), entry("lost", 40), entry("mistake", 25, "correction"));
  const { figures } = said(credit, "9.2.1.6", f);
  assert.deepEqual(figures["What was owed at the start, billed, collected and still owed at the end"], { start: 600, billed: 300, collected: 50, end: 685 });
  assert.equal(figures["What was received that is matched to no standing bill"], 70);
  assert.deepEqual(figures["What is overdue, by how late it is"], { "1 to 30 days": 685 });
  assert.equal(figures["What was written off as lost"], 40, "a correction of the books is no loss, though it lowers what is owed");
});

test("9.2.1.7 asks for the newest decision about each customer, and for nothing when the credit is kept", () => {
  const customers = [rec(Customer, { id: "north", name: "North" }), rec(Customer, { id: "north-west", name: "North West" })];
  const f = facts(...customers, bill("b1", "north", 1000), bill("b6", "north-west", 80), decided("old", "What credit should north have from now on?", "Stop the credit", { decided_at: "2026-05-01T10:00:00Z" }),
    decided("new", "What credit should north have from now on?", "Restore the credit"), decided("other", "What credit should north-west have from now on?", "Stop the credit"));
  assert.deepEqual(creditChanges(f).map((w) => [requestOf(w), String(w.about).split(".")[0]]), [["wants-customer--decision-record--new", "Restore the credit of North (north)"], ["wants-customer--decision-record--other", "Stop the credit of North West (north-west)"]]);
  assert.deepEqual(creditChanges(facts(...customers, decided("k", "What credit should north have from now on?", "Keep the credit"))), []);
});

test("9.2.2.1 asks once for each record, however many things it lacks, and never bills a person for a number", () => {
  const line = (id: string) => ({ id, name: id, price: money(5) });
  const f = facts(rec(Customer, { id: "north", name: "North", party: "north-co" }), rec(Customer, { id: "ann", name: "Ann", party: "ann" }), rec(Customer, { id: "stray", name: "Stray" }),
    rec(Party, { id: "north-co", kind: "organization", name: "North" }), rec(Party, { id: "ann", kind: "person", name: "Ann" }), rec(PriceList, { id: "list", name: "List", status: "approved", currency: "USD", lines: [line("x"), line("y")] }));
  assert.deepEqual(details(f).map(requestOf).toSorted(), ["wants-customer--customer--stray", "wants-party--customer--north", "wants-price-list--price-list--list"]);
  assert.deepEqual(Object.values(said(billing, "9.2.2.1", f).figures), [{ north: ["a registered name", "a tax or registration number"], stray: ["a party"], x: ["a unit"], y: ["a unit"] }]);
});

test("9.2.3.4 never adds dollars to euros, and ages each part of a payment plan on its own", () => {
  const plan = bill("b7", "east", 900, { installments: [{ due_date: "2026-05-15", amount: money(300) }, { due_date: "2026-06-10", amount: money(300) }, { due_date: "2026-07-15", amount: money(300) }] });
  const { figures } = said(receivable, "9.2.3.4", facts(...TWO, plan, paid("p1", 350, "2026-05-15", "b7")));
  assert.deepEqual(figures["What each customer owes"], { EUR: { south: 200 }, USD: { north: 1000, south: 600, east: 550 } });
  assert.deepEqual(figures["How much is not yet due, and how late the rest is"], { EUR: { "31 to 60 days late": 200 }, USD: { "31 to 60 days late": 1000, "not yet due": 900, "1 to 30 days late": 250 } });
});

test("9.2.4.2 asks about each late bill, and holds back only the one a loose receipt may have paid", () => {
  const f = facts(...TWO, paid("p1", 250, "2026-05-02", "b1"));
  assert.deepEqual(nextSteps(f).map((q) => [q.id, q.held.must[0]]), [["overdue-b1", "750 USD"], ["overdue-b3", "200 EUR"]]);
  const loose = facts(...TWO, paid("p9", 200, "2026-05-20", undefined, "EUR"));
  assert.deepEqual(nextSteps(loose).map((q) => q.id), ["overdue-b1"]);
  assert.match(said(collections, "9.2.4.2", loose).why, /Left out: the payment p9 names no bill/);
  assert.equal(said(collections, "9.2.4.2", facts(bill("b2", "south", 600, { due_date: TODAY }), paid("p", 1, "2026-06-01", "b0"))).opens, true, "a bill due today does not keep the activity shut");
});

test("9.2.4.3 takes a plan only when it comes to what is owed, in the bill's currency, on days to come", () => {
  const talk = rec(Interaction, { id: "i1", customer: "north", happened_at: "2026-06-10T10:00:00Z", kind: "call", about: "The late bill", outcome: "They ask for two more months" });
  const world = (installments?: Invoice["installments"]): Facts => facts(bill("b1", "north", 1000, installments ? { installments } : {}), paid("p1", 250, "2026-05-02", "b1"), talk, rec(Customer, { id: "north", name: "North", party: "north-co" }),
    policy("late", "Policy on late payers", [{ id: "time", name: "Most time", text: "90 days more" }]));
  const plan = (...parts: readonly [string, number, string?][]) => parts.map(([due_date, value, currency]) => ({ due_date, amount: money(value, currency) })), f = world();
  const refused = (installments: ReturnType<typeof plan>): string | null => refusePlan({ id: "b1", value: { ...bill("b1", "north", 1000).value, installments } }, f);
  assert.equal(refused(plan(["2026-07-01", 400], ["2026-08-01", 350])), null);
  assert.match(refused(plan(["2026-07-01", 1000])) ?? "", /750 USD is owed/);
  assert.match(refused(plan(["2026-06-01", 750])) ?? "", /past/);
  assert.match(refused(plan(["2026-07-01", 750, "EUR"])) ?? "", /USD/);
  assert.deepEqual(signedTerms(f), [], "nothing is asked to be signed before a plan is agreed");
  assert.deepEqual(signedTerms(world(plan(["2026-07-01", 750]))).map(requestOf), ["wants-contract--invoice--b1-payment-plan"]);
});

test("9.2.4.4 talks over the oldest debt first, and meets once a week at most", () => {
  const bills = [bill("young", "south", 5000, { due_date: "2026-06-01" }), bill("old", "north", 10), bill("fine", "east", 9, { due_date: "2026-07-01" })];
  assert.deepEqual(weekly(facts(...bills)).map((p) => [p.id, p.items.map((i) => i.id)]), [[`overdue-accounts-${TODAY}`, ["old", "young"]]]);
  const held = (day: string): Made => rec(Meeting, { id: `overdue-accounts-${day}`, title: "t", goal: "g", outcome_expected: ["o"], called_by: "finance-agent", attendees: [{ id: "ana", kind: "person" }], agenda: [{ id: "old", title: "Old", status: "done" }], status: "closed", opened_at: `${day}T09:00:00Z`, closed_at: `${day}T10:00:00Z`, outcome: { reached: "yes", summary: "Done" } });
  assert.deepEqual(weekly(facts(...bills, held("2026-06-10"))), []);
  assert.equal(weekly(facts(...bills, held("2026-06-08"))).length, 1);
});

test("9.2.4.6 carries out each choice for its own debt, and restates what is left and not what was billed", () => {
  const people = ["north", "south"].map((id) => rec(Customer, { id, name: id, party: `${id}-co` })), choice = (b: string, answer: string) => decided(`default-${b}`, "What do we do?", answer, { decides: { path: `finance/invoices/${b}.json` } });
  const f = facts(...people, bill("b1", "north", 1000), bill("b2", "south", 600), bill("b8", "south", 50), paid("p1", 250, "2026-05-02", "b1"), choice("b1", "Agree new terms"), choice("b2", "Use a lawyer or agency"), choice("b8", "Give up the debt"));
  assert.deepEqual(toPropose(f).map((r) => [r.id, r.value["principal"]]), [["loan-b1", money(750)]]);
  assert.deepEqual(recoveries(f).map(requestOf), ["wants-legal-matter--invoice--b2"], "the agreement waits for the terms of the loan");
  assert.deepEqual(Object.values(said(collections, "9.2.4.6", f).figures), [{ b1: 750, b2: 600 }]);
});

test("9.2.4.7 calls nobody in default whose bill names no arrangement or whose next day is still to come", () => {
  const deal = (id: string, due: string): Made => rec(Contract, { id, title: `Plan ${id}`, status: "issued", counterparty: "north-co", contract_type: "other", terms: [{ id: "t", kind: "obligation", text: "Pay", on: "them", due }] });
  const f = facts(deal("c1", "2026-06-01"), deal("c2", "2026-07-01"), bill("b1", "north", 1000, { contract: "c1" }), bill("b2", "south", 600, { contract: "c2" }), bill("b3", "south", 200), paid("p1", 250, "2026-05-02", "b1"));
  assert.deepEqual(defaults(f).map((q) => [q.id, q.held.must]), [["default-b1", ["750 USD", "2026-06-01", "250 USD"]]]);
});

const complaint = (id: string, more: Partial<SupportCase> = {}): Made => rec(SupportCase, { id, opened: "2026-05-20T09:00:00Z", channel: "email", kind: "complaint", customer: "north", summary: "We never ordered the second line", reason: "billing", status: "open", root_cause: "The order held one line", ...more });
const taxed = bill("b1", "north", 1320, { lines: [{ description: "First", line_amount: money(1000), tax_percent: 10 }, { description: "Second", line_amount: money(200), tax_percent: 10 }], tax_total: money(120) });

test("9.2.5.2 takes the tax off with its line, counts what was paid, and asks which bill when nobody said", () => {
  const f = facts(taxed, complaint("c1"), paid("p1", 1200, "2026-05-02", "b1"));
  assert.deepEqual(Object.values(said(adjustments, "9.2.5.2", f).figures), [{ "as-it-is": { change: 0, owes: 120 }, "without-line-1": { change: -1100, owes: -980 }, "without-line-2": { change: -220, owes: -100 } }]);
  const two = [taxed, bill("b9", "north", 70)];
  assert.deepEqual(changes(facts(...two, complaint("c1"))), []);
  assert.equal(said(adjustments, "9.2.5.2", facts(...two, complaint("c1"))).opens, false);
  assert.deepEqual(changes(facts(...two, complaint("c1", { summary: "Bill B9 is wrong" }))).map((q) => q.id), ["adjust-b9"]);
  assert.deepEqual(changes(facts(taxed, complaint("c1", { reason: "delivery", summary: "The parcel came late" }))), [], "a case about something else is no dispute");
  assert.deepEqual(changes(facts(taxed, complaint("c1", { status: "closed", resolution: "We explained the bill" }))), [], "a case that was put right asks nothing");
});

test("9.2.5.2 puts a second complaint about a bill already answered as a question of its own", () => {
  const before = decided("adjust-b1", "What do we do about bill B1?", "as-it-is", { decides: { path: "finance/invoices/b1.json" }, decided_at: "2026-05-10T10:00:00Z" });
  assert.deepEqual(changes(facts(taxed, before, complaint("c2"))).map((q) => q.id), ["adjust-b1-c2"]);
  assert.deepEqual(answers(facts(taxed, before, complaint("c2"))), [], "the old answer was to another complaint");
});

test("9.2.5.3 tells the customer what was chosen in words, and keeps our own limits to ourselves", () => {
  const choice = decided("adjust-b1", "What do we do about bill B1?", "without-line-2", { decides: { path: "finance/invoices/b1.json" }, reasons: [{ claim: "The order held one line.", kind: "for" }, { claim: "The policy lets us give back 500 USD without asking", kind: "context" }],
    candidates: [{ id: "without-line-2", label: "Take Second off the bill, 220 USD", proposed_by: { kind: "agent" } }] });
  const [w, ...rest] = answers(facts(taxed, complaint("c1"), choice));
  assert.ok(w && !rest.length);
  assert.equal(requestOf(w), "wants-support-case--support-case--c1");
  assert.equal(w.about, "Answer the customer, who said: We never ordered the second line. The bill is B1, for 1320 USD. We offer: Take Second off the bill, 220 USD. Our reasons: The order held one line.");
});

test("9.2.5.4 calls one meeting for each open question and none for an answered one", () => {
  const open = (b: string): Made => rec(DecisionRecord, { id: `adjust-${b}`, question: "What do we do?", status: "open", decides: { path: `finance/invoices/${b}.json` }, candidates: [{ id: "as-it-is", label: "Leave it", proposed_by: { kind: "agent" } }, { id: "half", label: "Take half", proposed_by: { kind: "agent" } }] });
  const f = facts(taxed, bill("b2", "south", 600), complaint("c1"), complaint("c2", { customer: "south" }), open("b1"), open("b2"));
  assert.deepEqual(billTalks(f).map((p) => p.id), ["disputed-b1", "disputed-b2"]);
  assert.deepEqual(Object.values(said(adjustments, "9.2.5.4", f).figures), [{ b1: { "as-it-is": 1320 }, b2: { "as-it-is": 600 } }], "a way that names no line has no amount");
  assert.deepEqual(billTalks(facts(taxed, complaint("c1"), decided("adjust-b1", "What do we do?", "as-it-is", { decides: { path: "finance/invoices/b1.json" } }))), []);
});

test("an answered request that no longer says what is wanted is told to a person and never changed", () => {
  const world = (status: Request["status"]): Facts => facts(taxed, complaint("c1"), decided("adjust-b1", "What do we do about bill B1?", "Take half off", { decides: { path: "finance/invoices/b1.json" } }),
    rec(Request, { id: "wants-support-case--support-case--c1", wants: "support-case", about: "Something older", from: "9.2.5.3", raised: "2026-06-01", status }));
  assert.match(said(adjustments, "9.2.5.3", world("approved")).why, /Left out: .*is approved already/);
  assert.equal(said(adjustments, "9.2.5.3", world("approved")).ok, true);
  assert.equal(said(adjustments, "9.2.5.3", world("requested")).ok, false, "one nobody answered is still to be brought up to date");
});

test("a bill given up is chased no more, asked about no more, and never counts as paid late or on time", () => {
  const lost = facts(bill("b1", "north", 1000), paid("p1", 600, "2026-05-11", "b1"), entry("lost", 400));
  assert.deepEqual([nextSteps(lost), weekly(lost), signedTerms(lost)], [[], [], []]);
  assert.deepEqual(Object.values(history(lost)), [{}, 0], "it was never paid in full, and what was due was not paid by its day");
  assert.deepEqual(nextSteps(facts(bill("b1", "north", 1000), entry("some", 400))).map((q) => q.held.must[0]), ["600 USD"]);
});

test("9.2.1.3 holds a customer to what was really due: a credit note and a correction take their part off", () => {
  const f = facts(bill("b1", "north", 1000), bill("n1", "north", 300, { kind: "credit-note", original_invoice: "b1", issue_date: "2026-04-10" }), entry("mistake", 200, "correction"), paid("p1", 500, "2026-04-20", "b1"));
  assert.deepEqual(Object.values(history(f)), [{ b1: -11 }, 1]);
});

test("9.2.1.5 says what the last answer left open: a rise without an amount, and the limit a restored credit had", () => {
  const ask = "What credit should north have from now on?", at = (day: string) => ({ decided_at: `${day}T10:00:00Z` }), today = (...d: readonly Made[]): string => String(reviews(facts(bill("b1", "north", 1000), ...d))[0]?.settled.question).slice(ask.length + 1);
  const limit = decided("limit", ask, "5000 USD", at("2026-01-01")), stop = decided("stop", ask, "Stop the credit", at("2026-02-01")), back = decided("back", ask, "Restore the credit", at("2026-03-01"));
  assert.equal(today(limit, decided("up", ask, "Raise the credit", at("2026-02-01"))), "It was raised on 2026-02-01, and nobody wrote down to how much.");
  assert.equal(today(limit, stop), "Today it is stopped.");
  assert.equal(today(limit, stop, back), "Today it is 5000 USD.");
  assert.equal(today(stop, back), "No limit is on record.");
});

test("a question opened for the first time may hold no figure the model made up, and one that others added to stands", () => {
  const task = collections.activities["9.2.4.2"]?.tasks["9.2.4.2.N1"], again = collections.activities["9.2.4.2"]?.tasks["9.2.4.2.N2"], late = bill("b1", "north", 1000), [q] = nextSteps(facts(late));
  assert.ok(q && task?.kind === "generate" && again?.kind === "generate");
  const words = (claim: string) => ({ id: q.id, value: { id: q.id, status: "open", ...q.opensWith, ...q.settled, reasons: [{ claim, kind: "for" as const }] } });
  const true_ = "1000 USD is still owed and was due on 2026-05-01", made = `${true_}. They promised 700 USD by 2026-07-01`;
  assert.equal(task.refuse?.(words(true_), facts(late), []) ?? null, null);
  assert.match(String(task.refuse?.(words(made), facts(late), [])), /which no record says/);
  const added = facts(late, { record: DecisionRecord, id: q.id, value: words(made).value });
  assert.deepEqual(again.each?.(added), [], "what somebody added does not have the question worded again");
  assert.equal(again.refuse?.(words(made), added, []) ?? null, null, "and it may be repeated when the question is");
});

test("a part of a payment plan in another currency is not counted as the bill's own", () => {
  const mixed = bill("b1", "north", 900, { due_date: "2026-05-01", installments: [{ due_date: "2026-07-01", amount: money(600, "EUR") }, { due_date: "2026-08-01", amount: money(300) }] }), f = facts(mixed);
  assert.deepEqual(kept(f, Invoice).map((b) => openParts(f, b)), [[{ due: "2026-05-01", left: 600 }, { due: "2026-08-01", left: 300 }]]);
});

test("9.2.4.4 never calls one debt larger than another in a different currency", () => {
  const due = { due_date: "2026-05-01" }, order = weekly(facts(bill("a", "north", 100, due), bill("b", "south", 900, { ...due, payable_amount: money(900, "EUR") }), bill("c", "north", 500, due), bill("d", "south", 50, { ...due, payable_amount: money(50, "EUR") })));
  assert.deepEqual(order[0]?.items.map((i) => i.id), ["b", "d", "c", "a"]);
});
