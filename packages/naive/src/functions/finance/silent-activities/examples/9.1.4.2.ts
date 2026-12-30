// 9.1.4.2: two accounts whose cost follows the deliveries made. Sixty deliveries in February, and nothing is stored.
// An account names its driver by the metric that counts it.
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COST = "The cost gathered on each account in the period", ONE = "What one unit of its driver costs on each account";
const usd = (value: number) => ({ value, currency: "USD" });
const spent = (van: number, boxes: number, blank = 0) => [{ account: "test-van", debit: usd(van) }, { account: "test-boxes", debit: usd(boxes) }, ...(blank ? [{ account: "", debit: usd(blank) }] : []), { account: "test-bank", credit: usd(van + boxes + blank) }];
const account = (id: string, code: string, name: string): Rec => rec(LedgerAccount, { id, status: "active", code, name, account_type: "expense", cost_behaviour: "variable", cost_driver: "test-deliveries" });
const count = (metric: string, value: number): Rec => rec(MetricReading, { id: `${metric}-february`, metric, value, period_start: "2026-02-01", as_of: "2026-02-28", scenario: "actual" });
const business: readonly Rec[] = [
  account("test-van", "6200", "Test van"), account("test-boxes", "6300", "Test boxes"), count("test-deliveries", 60), count("test-kilometres", 1200),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: spent(1200, 300) }),
];
const both = (van: number, boxes: number) => ({ "test-van": van, "test-boxes": boxes });
const says = (cost: unknown, one: unknown) => ({ leaves: [], says: { [COST]: cost, [ONE]: one } });

export const example: Example = {
  business,
  then: says(both(1200, 300), both(20, 5)),
  missing: [{ input: LedgerAccount, set: null }, { input: JournalEntry, set: null, then: says(null, null) }, { input: MetricReading, set: null }],
  notGoodEnough: [
    { input: LedgerAccount, set: { cost_driver: undefined }, when: "no account says what drives its cost" },
    { input: JournalEntry, set: { lines: spent(900, 300, 300) }, when: "one amount is posted to a blank account", then: says(both(900, 300), null) },
    { input: MetricReading, set: { period_start: undefined }, when: "the count does not say what days it covers" },
  ],
  changed: [
    { input: LedgerAccount, set: { cost_driver: "test-kilometres" }, then: says(both(1200, 300), both(1, 0.25)) },
    { input: JournalEntry, set: { lines: spent(1500, 300) }, then: says(both(1500, 300), both(25, 5)) },
    { input: MetricReading, set: { value: 100 }, then: says(both(1200, 300), both(12, 3)) },
  ],
  takenBack: [
    { input: LedgerAccount, set: { status: "retired" }, then: says(both(1200, 300), both(20, 5)) },
    { input: JournalEntry, set: { status: "void" }, then: says(both(0, 0), both(0, 0)) },
    { input: MetricReading, set: null },
  ],
};
