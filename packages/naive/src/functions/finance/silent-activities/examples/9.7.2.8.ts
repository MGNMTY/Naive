// 9.7.2.8: the bank billed three transfers at 10 USD. Two were made and 8 USD was agreed. The bill gets the list of what is
// wrong, the founder is asked what to do, and the talk with the bank is asked for from whoever keeps such talks.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const SHOULD = "What the bank should have charged", YEAR = "What the bank has cost the business over the last twelve months";
const usd = (value: number) => ({ value, currency: "USD" });
const agreed = (transfer?: number) => [{ id: "transfer", description: "Outgoing transfer", quantity: 1, ...(transfer === undefined ? {} : { unit_price: usd(transfer) }) }, { id: "monthly", description: "Monthly account fee", quantity: 1, ...(transfer === undefined ? {} : { unit_price: usd(15) }) }];
const transfer = (id: string, value_date: string): Rec => rec(Payment, { id, direction: "outgoing", kind: "payment", status: "fulfilled", method: "transfer", money_account: "test-main", amount: usd(300), value_date, bank_charges: { amount: usd(1), borne_by: "us" } });
const charged = (transfers: number) => ({ payable_amount: usd(transfers * 10 + 15), lines: [
  { description: "Outgoing transfer", quantity: transfers, unit_price: usd(10), line_amount: usd(transfers * 10) }, { description: "Monthly account fee", quantity: 1, unit_price: usd(15), line_amount: usd(15) },
] });
const bill = rec(Invoice, { id: "test-fee-bill", direction: "received", status: "issued", supplier: "test-bank", invoice_number: "TB-0002", issue_date: "2026-02-28", currency: "USD", ...charged(3) });
const business = [
  rec(MoneyAccount, { id: "test-main", name: "Test main account", party: "test-bank" }), bill,
  rec(Quote, { id: "test-bank-prices", direction: "received", status: "issued", supplier: "test-bank", party: "test-bank", issue_date: "2026-01-01", valid_until: "2026-12-31", lines: agreed(8) }),
  transfer("test-transfer-1", "2026-02-05"), transfer("test-transfer-2", "2026-02-19"),
];

/** What the bill was found to say: how many transfers it charges, how many were really made (null when nobody could count) and the price agreed (null when none is). */
interface Found { readonly billed: number; readonly made: number | null; readonly price: number | null; readonly name: string; readonly number: string }
const usual: Found = { billed: 3, made: 2, price: 8, name: "Test main account", number: "TB-0002" };
const wrong = (f: Found): readonly { readonly kind: "quantity" | "price"; readonly detail: string }[] => [
  ...(f.made === null || f.made === f.billed ? [] : [{ kind: "quantity" as const, detail: `${f.billed} billed and ${f.made} made` }]),
  ...(f.price === null ? [] : [{ kind: "price" as const, detail: `10 USD charged and ${f.price} USD agreed` }]),
];
const marked = (over: Partial<Found> = {}): Rec => ({ ...bill, value: { ...bill.value, ...charged(over.billed ?? usual.billed), exceptions: wrong({ ...usual, ...over }).map((w) => ({ kind: w.kind, line: "Outgoing transfer", detail: w.detail, found_on: "2026-03-02" })) } });
const talk = (over: Partial<Found> = {}): Rec => { const f = { ...usual, ...over }; return rec(Request, {
  id: requestIdFor(Interaction, { type: Invoice, id: "test-fee-bill" }), wants: "interaction", from: "9.7.2.8", raised: "2026-03-02", status: "requested", basis: ["test-main", "test-fee-bill"],
  about: `Put on record the talk with test-bank about bill ${f.number}, and what it answers on each of these. ${wrong(f).map((w) => `Outgoing transfer: ${w.detail}.`).join(" ")}`,
}); };
const choice = (over: Partial<Found> = {}): Rec => {
  const f = { ...usual, ...over };
  return rec(DecisionRecord, {
    id: "bank-fees-test-fee-bill", status: "open", question: `The bank charged ${charged(f.billed).payable_amount.value} USD for ${f.name}. Do we accept that?`,
    options: ["Accept the fees", "Change the services used", "Move to another bank"], reasons: wrong(f).map((w) => ({ claim: `Outgoing transfer: ${w.detail}`, kind: "against" as const })),
  });
};
const result = (over: Partial<Found>, should: number | null, year: number): Result => ({ leaves: [marked(over), talk(over), choice(over)], says: { [SHOULD]: should === null ? null : { "test-fee-bill": should }, [YEAR]: year } });
const noPrice = result({ price: null }, null, 47), dearer = { lines: agreed(9) };

export const example: Example = {
  business,
  then: result({}, 31, 47),
  missing: [
    { input: MoneyAccount, set: null }, { input: Invoice, set: null }, { input: Quote, set: null, then: noPrice },
    { input: Payment, set: null, then: result({ made: null }, 39, 45) },
  ],
  notGoodEnough: [
    { input: MoneyAccount, set: { party: undefined }, when: "nothing says which bank holds the account" },
    { input: Invoice, set: { lines: [{ description: "Bank fees", line_amount: usd(45) }] }, when: "the statement shows no service, quantity or price" },
    { input: Quote, set: { lines: agreed() }, when: "the bank's list gives no price", then: noPrice },
    { input: Payment, set: { method: undefined }, when: "nothing says how the payments were made", then: result({ made: null }, 39, 47) },
  ],
  changed: [
    { input: MoneyAccount, set: { name: "Test daily account" }, then: result({ name: "Test daily account" }, 31, 47) },
    // The bank sent the same charges again under a new number. What is wrong with them stays as it was found.
    { input: Invoice, set: { invoice_number: "TB-0002-A" }, then: { ...result({}, 31, 47), leaves: [talk({ number: "TB-0002-A" }), choice()] } },
    // The bank took the transfer that was never made off the bill, so only the price is still wrong.
    { input: Invoice, set: charged(2), then: result({ billed: 2 }, 31, 37) },
    { input: Quote, set: dearer, then: result({ price: 9 }, 33, 47) },
    { input: Payment, set: { value_date: "2026-01-20" }, then: result({ made: 0 }, 15, 47) },
  ],
  takenBack: [
    { input: MoneyAccount, set: null }, { input: Invoice, set: { status: "void" } }, { input: Quote, set: { status: "void" }, then: noPrice },
    // The bank may charge for a payment it sent back, so both still count.
    { input: Payment, set: { returned: { on: "2026-02-25", reason: "The test account was closed" } }, then: result({}, 31, 47) },
  ],
  // What a person has answered stands, and the bill and the other open record still follow the new price.
  answered: [
    { record: DecisionRecord, set: { status: "decided", answer: "Change the services used", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: Quote, change: dearer, leaves: [marked({ price: 9 }), talk({ price: 9 })] },
    { record: Request, set: { status: "approved" }, input: Quote, change: dearer, leaves: [marked({ price: 9 }), choice({ price: 9 })] },
  ],
};
