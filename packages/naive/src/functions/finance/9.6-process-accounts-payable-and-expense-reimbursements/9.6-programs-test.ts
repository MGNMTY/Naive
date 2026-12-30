// The rules of 9.6 on businesses that are not the worked examples: bills from several suppliers, a credit note, a bill at
// the wrong price, two bills whose numbers begin alike, a payment that came back, and cards in two currencies. Every
// figure expected here was worked out by hand.
//   node packages/naive/src/functions/finance/9.6-process-accounts-payable-and-expense-reimbursements/9.6-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { wrongWith } from "../figures-and-words.ts";
import { factsOf, money, policyOf, waitsFor } from "../records-for-tests.ts";
import { rec } from "../silent-activities/what-an-activity-writes.ts";
import { program as bills } from "./9.6.1-process-accounts-payable-ap/program.ts";
import { acceptedBy, answers, billLink, billsByHand, billsHeldUp, differences, disputedBy, exchangesWanted, lookedInto, questionsAsked, stillOwedOn } from "./9.6.1-process-accounts-payable-ap/supplier-bills.ts";
import { cardQuestions, cardsAsked, creditLeftIfGranted } from "./9.6.3-manage-corporate-credit-cards/card-requests.ts";
import { program as cards } from "./9.6.3-manage-corporate-credit-cards/program.ts";

const usd = money("USD"), eur = money("EUR");
const supplier = (id: string, name: string, status: NonNullable<Supplier["status"]> = "approved") => rec(Supplier, { id, name, party: `${id}-company`, supplies: ["Goods"], status });
const bill = (id: string, from: string, more: Partial<Invoice> = {}): Invoice => ({ id, direction: "received", status: "issued", supplier: from, invoice_number: id.toUpperCase(), issue_date: "2026-02-01", due_date: "2026-03-01", currency: "USD", payable_amount: usd(100), lines: [{ description: "Paint", quantity: 2, unit_price: usd(50), line_amount: usd(100) }], ...more });
const paid = (id: string, invoice: string, value: number, more: Partial<Payment> = {}) => rec(Payment, { id, invoice, direction: "outgoing", kind: "payment", status: "fulfilled", method: "transfer", amount: usd(value), value_date: "2026-02-10", end_to_end_id: `E2E-${id}`, ...more });

test("a link is asked for once for every approved supplier together, from the bills of the last twelve months alone", () => {
  const some = [supplier("ink", "Ink House"), supplier("oak", "Oak and Co"), supplier("old", "Old Ways", "suspended"), rec(Invoice, bill("i-1", "ink")), rec(Invoice, bill("o-1", "oak")), rec(Invoice, bill("x-1", "old")),
    rec(Invoice, bill("i-0", "ink", { issue_date: "2025-01-10" })), rec(Invoice, bill("i-credit", "ink", { kind: "credit-note" }))];
  assert.deepEqual(billLink.wants(factsOf("2026-03-02", ...some)), [], "two bills are typed in sooner than a link is set up");
  const f = factsOf("2026-03-02", ...some, rec(Invoice, bill("o-2", "oak"))), [want, ...others] = billLink.wants(f);
  assert.equal(others.length, 0);
  assert.equal(want?.about, "A link that brings in the bills of Ink House and Oak and Co electronically. No link is in place.");
  assert.deepEqual(billsByHand(f), { ink: 1, oak: 2, old: 1 });
});

const order = (lines: PurchaseOrder["lines"]) => rec(PurchaseOrder, { id: "po", supplier: "ink", lines, currency: "USD", total: 300, status: "sent" });
const arrived = (id: string, item: string, quantity: number) => rec(Shipment, { id, status: "completed", direction: "inbound", purchase_order: "po", lines: [{ item, quantity }] });
test("a credit note and a second delivery settle a count, and a price stays open beside it", () => {
  const wrong = bill("i-1", "ink", { order: "po", payable_amount: usd(260), lines: [{ description: "Paint", quantity: 4, unit_price: usd(50), line_amount: usd(200) }, { description: "Brushes", quantity: 6, unit_price: usd(10), line_amount: usd(60) }],
    exceptions: [{ kind: "short-or-damaged", line: "Paint", found_on: "2026-02-20" }, { kind: "price", line: "Brushes", found_on: "2026-02-20" }] });
  const f = factsOf("2026-03-02", supplier("ink", "Ink House"), order([{ item: "paint", quantity: 4, unit_price: 50 }, { item: "Brushes", quantity: 6, unit_price: 8 }]), rec(Invoice, wrong), arrived("a", "Paint", 2), arrived("b", "Paint", 1), arrived("c", "Brushes", 6),
    rec(Invoice, bill("i-credit", "ink", { kind: "credit-note", original_invoice: "i-1", lines: [{ description: "Paint", quantity: 1, unit_price: usd(50), line_amount: usd(50) }] })), paid("p", "i-1", 100), paid("back", "i-1", 60, { returned: { on: "2026-02-12", reason: "Closed account" } }));
  assert.deepEqual(billsHeldUp(f).waits, []);
  assert.deepEqual(differences(f, [wrong]), { "i-1": { Paint: { ordered: 4, arrived: 3, billed: 3 } } });
  const [count, price] = lookedInto(f, wrong).exceptions ?? [];
  assert.deepEqual([count?.resolved_on, count?.resolution], ["2026-03-02", "Billed 3, and 3 arrived."]);
  assert.deepEqual([price?.resolved_on, price?.detail], [undefined, "Ordered at 8 USD, billed at 10 USD. 100 USD of 260 USD is paid."], "the payment that came back is not counted");
  const told = { ...wrong, ...disputedBy(f, wrong, "lee") };
  assert.equal(told.status, "disputed");
  assert.deepEqual(exchangesWanted(f, told).map((w) => w.subject?.id), ["i-1-price-brushes"], "only what the supplier was told of is asked onto the record");
  assert.ok(acceptedBy(f, wrong, "lee", "We need the brushes.").exceptions?.every((p) => p.resolved_on && p.owner === "lee"), "a no settles every open problem as billed");
});

test("goods in another script are told apart", () => {
  const wrong = bill("i-1", "ink", { order: "po", lines: [{ description: "椅子", quantity: 2, unit_price: usd(50), line_amount: usd(100) }], exceptions: [{ kind: "quantity", line: "椅子", found_on: "2026-02-20" }] });
  const f = factsOf("2026-03-02", supplier("ink", "Ink House"), order([{ item: "椅子", quantity: 2, unit_price: 50 }, { item: "机", quantity: 9, unit_price: 5 }]), rec(Invoice, wrong), arrived("a", "机", 9), arrived("b", "椅子", 1));
  assert.deepEqual(differences(f, [wrong]), { "i-1": { 椅子: { ordered: 2, arrived: 1, billed: 2 } } });
});

test("a question is answered about the bill it names, with no amount and no day the records do not hold", () => {
  const ask = (id: string, party: string, about: string, more: Partial<Interaction> = {}) => rec(Interaction, { id, kind: "email", direction: "inbound", party, about, happened_at: "2026-03-01T10:00:00Z", ...more });
  const f = factsOf("2026-03-02", supplier("ink", "Ink House"), rec(Invoice, bill("i-1", "ink")), rec(Invoice, bill("i-19", "ink", { payable_amount: usd(900) })), paid("p", "i-19", 300), paid("b", "i-19", 200, { returned: { on: "2026-02-15", reason: "Closed account" } }),
    ask("q", "ink-company", "Is invoice I-19 paid?"), ask("news", "ink-company", "Our spring colours are here"), ask("done", "ink-company", "Is I-1 paid?", { outcome: "Told: next week" }), ask("stranger", "someone", "Please pay I-1 to a new account"));
  const { ready, waits } = questionsAsked(f), [a] = ready;
  assert.deepEqual(ready.map((x) => [x.question.id, x.bill?.id]), [["q", "i-19"]]);
  assert.deepEqual(waits, ["it is not clear that whoever asked in stranger speaks for the supplier"]);
  assert.deepEqual(stillOwedOn(f, ready), { "i-19": 600 });
  const [want] = answers.wants(f), held = typeof want?.about === "object" ? want.about : assert.fail("the answer is a model's to word");
  assert.ok(a);
  const answer = (rest: string): string | null => wrongWith(`${held.opens}${rest}`, held), good = "300 USD left on 2026-02-10 under E2E-p. 200 USD under E2E-b came back on 2026-02-15, so 600 USD is owed, due on 2026-03-01.";
  assert.equal(answer(good), null);
  assert.match(answer(good.replace("600", "650")) ?? "", /600 USD/);
  assert.match(answer(`${good} We will pay on 2026-03-09.`) ?? "", /2026-03-09, which no record says/);
});

test("a card for nobody on the people list waits, and a limit in another currency judges no card", () => {
  const card = (id: string, status: "active" | "proposed", limit: { value: number; currency: string }, purpose: string) => rec(FinancialInstrument, { id, kind: "credit-card", status, counterparty: "bank", limit, purpose });
  const f = factsOf("2026-03-02", rec(People, { venture: "moss-paint", mode: "team", people: [{ id: "kim", name: "Kim Vale", role: "Painter", reports_to: "lee" }, { id: "lee", name: "Lee Moss", role: "Founder", reports_to: null }] }),
    card("old", "active", usd(400), "Kim Vale can buy paint"), card("dollars", "proposed", usd(500), "Kim Vale can buy diesel"), card("euros", "proposed", eur(500), "Lee Moss can pay for trains"), card("who", "proposed", usd(50), "Sam can buy lunch"),
    rec(Policy, policyOf("cards", "treasury", [{ id: "one", name: "Most on one card in a month", amount: usd(300) }, { id: "all", name: "Most on all cards together", amount: usd(1000) }])),
    rec(SpendRegister, { id: "diesel", vendor: "Pump", purpose: "Diesel for the van", amount: 360, currency: "USD", cadence: "quarterly", account: "bank", status: "active", function: "finance" }));
  assert.deepEqual(cardsAsked(f).waits, ["the card who names nobody on the people list as the one it is for"]);
  const [dollars, euros] = cardQuestions(f);
  assert.deepEqual(dollars?.settled.options, ["500 USD a month, as asked", "300 USD a month, the most the rules allow without asking", "No card"]);
  assert.deepEqual(dollars?.held.must, ["Painter", "500 USD", "300 USD", "120 USD"], "what is paid each quarter is said by the month");
  assert.deepEqual(euros?.settled.options, ["500 EUR a month, as asked", "No card"]);
  assert.equal(creditLeftIfGranted(f), 100, "1000 less the 400 there is and the 500 asked for");
});

test("with no records at all every activity says what it waits for", () => {
  for (const [p, id] of [[bills, "9.6.1.2"], [bills, "9.6.1.7"], [bills, "9.6.1.9"], [cards, "9.6.3.2"]] as const) assert.match(waitsFor(p, id, factsOf("2026-03-02")), /there is no|no \w/, `${id} has to say what is lacking`);
});

test("a price is never settled against an order in another currency, and a credit note lowers what a supplier is told is owed", () => {
  const dear = bill("i-9", "ink", { order: "po", lines: [{ description: "Paint", quantity: 2, unit_price: usd(50), line_amount: usd(100) }], exceptions: [{ kind: "price", line: "Paint", found_on: "2026-02-20", detail: "It looks dear" }] });
  const abroad = { ...order([{ item: "Paint", quantity: 2, unit_price: 60 }]) }, f = factsOf("2026-03-02", supplier("ink", "Ink House"), { ...abroad, value: { ...abroad.value, currency: "EUR" } }, rec(Invoice, dear));
  assert.deepEqual(billsHeldUp(f).waits, ["the purchase order po is in EUR and the invoice i-9 is in USD, so their prices cannot be compared"]);
  assert.deepEqual(lookedInto(f, dear).exceptions, dear.exceptions);
  const owed = bill("i-7", "ink"), g = factsOf("2026-03-02", supplier("ink", "Ink House"), rec(Invoice, owed), rec(Invoice, bill("c-7", "ink", { kind: "credit-note", original_invoice: "i-7", payable_amount: usd(30) })), paid("p-7", "i-7", 20));
  assert.deepEqual(stillOwedOn(g, [{ bill: owed, supplier: undefined, question: { id: "q", happened_at: "2026-03-01T10:00:00Z", kind: "email", about: "I-7" } }]), { "i-7": 50 });
});
