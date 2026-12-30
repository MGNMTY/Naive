// 9.2.1.3: how promptly one customer has paid. Three bills, one paid early, one late and one not yet, and nothing is stored.
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const DAYS = "How many days early or late the customer paid each bill", SHARE = "The share of what they were billed that they paid on time";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, due_date: string, amount: number): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-01-01", due_date, currency: "USD", payable_amount: usd(amount),
  lines: [{ description: "Test benches", quantity: 1, unit_price: usd(amount), line_amount: usd(amount) }],
});
const paid = (id: string, invoice: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice, value_date, amount: usd(amount), money_account: "test-account", requested_execution_date: value_date });
const business = [bill("test-bill-1", "2026-01-31", 1000), bill("test-bill-2", "2026-02-10", 3000), paid("test-receipt-1", "test-bill-1", "2026-01-28", 1000), paid("test-receipt-2", "test-bill-2", "2026-02-15", 3000), givenUp("test-buyer", { adjustment_kind: "correction" })];
const nothing = { leaves: [], says: { [DAYS]: {}, [SHARE]: null } };

// A correction that takes 500 USD off the second bill leaves 1000 of 3500 paid on time.
const paidLate = { leaves: [], says: { [DAYS]: { "test-bill-1": -3, "test-bill-2": 5 }, [SHARE]: 0.25 } };
const off = givenUpOn("test-bill-2", paidLate, { leaves: [], says: { [DAYS]: { "test-bill-1": -3, "test-bill-2": 5 }, [SHARE]: 0.285714 } });

export const example: Example = {
  business,
  then: paidLate,
  missing: [{ input: Invoice, set: null, then: nothing }, { input: Payment, set: null }, off.missing],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date", then: nothing },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill", then: { leaves: [], says: { [DAYS]: {}, [SHARE]: 0 } } },
    off.notGoodEnough,
  ],
  changed: [
    { input: Invoice, set: { due_date: "2026-02-15" }, then: { leaves: [], says: { [DAYS]: { "test-bill-1": -18, "test-bill-2": 0 }, [SHARE]: 1 } } },
    { input: Payment, set: { value_date: "2026-02-20" }, then: { leaves: [], says: { [DAYS]: { "test-bill-1": 20, "test-bill-2": 10 }, [SHARE]: 0 } } },
    off.changed,
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: nothing },
    { input: Payment, set: { returned: { on: "2026-02-20", reason: "The test bank sent it back" } }, then: { leaves: [], says: { [DAYS]: {}, [SHARE]: 0 } } },
    off.takenBack,
  ],
};
