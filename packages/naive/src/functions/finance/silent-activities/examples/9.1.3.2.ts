// 9.1.3.2: two units sell and one head office pays the rent, which is shared out by how many desks each unit uses.
// A cost is direct when it is posted to the unit that sold. The unit the others sit under is the head office.
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const UNITS = "Sales, direct costs and profit of each unit, in money and as a share of its sales", SHARED = "The head office cost each unit carries", WHOLE = "How the units add up to the profit of the whole business";
const usd = (value: number) => ({ value, currency: "USD" });
/** February: what the south unit's materials cost, and the unit they name when they name one. */
const february = (southCost: number, southNamed = true) => [
  { account: "test-sales", credit: usd(8000), org_unit: "test-north" }, { account: "test-materials", debit: usd(2000), org_unit: "test-north" },
  { account: "test-sales", credit: usd(4000), org_unit: "test-south" }, { account: "test-materials", debit: usd(southCost), ...(southNamed ? { org_unit: "test-south" } : {}) },
  { account: "test-rent", debit: usd(800), org_unit: "test-office" }, { account: "test-bank", debit: usd(9200 - southCost) },
];
const account = (id: string, code: string, name: string, account_type: "asset" | "income" | "expense", cost_driver?: string): Rec => rec(LedgerAccount, { id, status: "active", code, name, account_type, ...(cost_driver ? { cost_driver } : {}) });
const count = (id: string, metric: string, entity: string, value: number): Rec => rec(MetricReading, { id, metric, entity, value, as_of: "2026-02-28", period_start: "2026-02-01", scenario: "actual" });
const business: readonly Rec[] = [
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: february(3000) }),
  rec(OrgUnit, { id: "test-office", name: "Test head office", status: "active", head: { role: "founder" } }),
  rec(OrgUnit, { id: "test-north", name: "Test north shop", status: "active", unit_of: "test-office", head: { role: "shop manager" } }),
  rec(OrgUnit, { id: "test-south", name: "Test south shop", status: "active", unit_of: "test-office", head: { role: "shop manager" } }),
  account("test-sales", "4000", "Test sales", "income"), account("test-materials", "5000", "Test materials", "expense"), account("test-rent", "6000", "Test rent", "expense", "test-desks"), account("test-bank", "1000", "Test bank", "asset"),
  count("test-desks-north", "test-desks", "test-north", 6), count("test-desks-south", "test-desks", "test-south", 2), count("test-visits-north", "test-visits", "test-north", 100), count("test-visits-south", "test-visits", "test-south", 300),
];
const north = { sales: 8000, direct_costs: 2000, profit: 6000, share: 0.75 }, south = { sales: 4000, direct_costs: 3000, profit: 1000, share: 0.25 }, none = { sales: 0, direct_costs: 0, profit: 0, share: null };
const units = { "test-north": north, "test-south": south }, whole = { units: 7000, head_office: -800, no_unit: 0, business: 6200 }, byDesk = { "test-north": 600, "test-south": 200 };
const says = (u: unknown, s: unknown, w: unknown) => ({ leaves: [], says: { [UNITS]: u, [SHARED]: s, [WHOLE]: w } });

export const example: Example = {
  business,
  then: says(units, byDesk, whole),
  missing: [{ input: JournalEntry, set: null }, { input: OrgUnit, set: null }, { input: LedgerAccount, set: null }, { input: MetricReading, set: null }],
  notGoodEnough: [
    { input: JournalEntry, set: { lines: february(3000, false) }, when: "one cost names no unit", then: says({ "test-north": north, "test-south": { sales: 4000, direct_costs: 0, profit: 4000, share: 1 } }, byDesk, { units: 10000, head_office: -800, no_unit: -3000, business: 6200 }) },
    { input: OrgUnit, set: { head: undefined }, when: "nothing says who leads a unit" },
    { input: LedgerAccount, set: { cost_driver: undefined }, when: "the shared cost has no basis for sharing", then: says(units, { "test-north": 0, "test-south": 0 }, whole) },
    { input: MetricReading, set: { entity: undefined }, when: "the counts name no unit", then: says(units, { "test-north": 0, "test-south": 0 }, whole) },
  ],
  changed: [
    { input: JournalEntry, set: { lines: february(2000) }, then: says({ "test-north": north, "test-south": { sales: 4000, direct_costs: 2000, profit: 2000, share: 0.5 } }, byDesk, { units: 8000, head_office: -800, no_unit: 0, business: 7200 }) },
    { input: OrgUnit, set: { unit_of: undefined }, then: says({ ...units, "test-office": { sales: 0, direct_costs: 800, profit: -800, share: null } }, {}, { units: 6200, head_office: 0, no_unit: 0, business: 6200 }) },
    { input: LedgerAccount, set: { cost_driver: "test-visits" }, then: says(units, { "test-north": 200, "test-south": 600 }, whole) },
    { input: MetricReading, set: { value: 5 }, then: says(units, { "test-north": 400, "test-south": 400 }, whole) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: says({ "test-north": none, "test-south": none }, { "test-north": 0, "test-south": 0 }, { units: 0, head_office: 0, no_unit: 0, business: 0 }) },
    { input: OrgUnit, set: { status: "retired" }, then: says(units, byDesk, whole) },
    { input: LedgerAccount, set: { status: "retired" }, then: says(units, byDesk, whole) },
    { input: MetricReading, set: null },
  ],
};
