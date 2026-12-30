// 9.4.2.3: a test press with 10000 USD to spend. By the end of February 6000 USD was planned, 5000 USD is booked and an
// order for 2000 USD is open. Nothing is stored.
import { Budget } from "../../../../records/types/budget.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COST = "What the project has cost so far", LEFT = "What is left after spending and open orders", LATE = "Whether the project is late, and whether it has spent more than was planned by now";
const usd = (value: number) => ({ value, currency: "USD" });
const cost = (amount: number, project?: string) => [{ account: "test-press-cost", debit: usd(amount), ...(project ? { project } : {}) }, { account: "test-bank", credit: usd(amount) }];
const entry = (id: string, period: string, amount: number): Rec => rec(JournalEntry, { id, status: "issued", entry_date: `${period}-20`, period, lines: cost(amount, "test-press") });
const plan = (...months: readonly (readonly [string, number])[]) => months.map(([period, amount]) => ({ category: "equipment", period, kind: "spend" as const, amount, source: "The test yearly plan", project: "test-press" }));
const on = (value: unknown) => ({ "test-press": value });
const says = (spent: number, left: number | null, over = false, late = false) => ({ leaves: [], says: { [COST]: on(spent), [LEFT]: left === null ? null : on(left), [LATE]: on({ late, over }) } });

export const example: Example = {
  business: [
    rec(Project, { id: "test-press", name: "Test press", kind: "capital", purpose: "Press test parts in house", status: "active", decision: "invest-test-press", sponsor: "test-founder", manager: "test-manager", budget: usd(10000), milestones: [{ id: "delivery", name: "Test delivery", due: "2026-02-15", met: "2026-02-14" }, { id: "opening", name: "Test opening", due: "2026-03-31" }] }),
    entry("test-cost-1", "2026-01", 4000), entry("test-cost-2", "2026-02", 1000),
    rec(PurchaseOrder, { id: "test-order", supplier: "test-maker", lines: [{ item: "Test tools", quantity: 1, unit_price: 2000 }], currency: "USD", total: 2000, status: "sent", decision: "invest-test-press" }),
    rec(Budget, { id: "test-budget-2026", title: "Test budget 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 40000, as_of: "2026-01-01", source: "The test bank" }, lines: plan(["2026-01", 4000], ["2026-02", 2000], ["2026-03", 4000]) }),
  ],
  then: says(5000, 3000),
  missing: [{ input: Project, set: null }, { input: JournalEntry, set: null }, { input: PurchaseOrder, set: null, then: says(5000, 5000) }, { input: Budget, set: null, then: says(5000, 3000) }],
  notGoodEnough: [
    { input: Project, set: { budget: undefined }, when: "the project has no approved amount" },
    { input: JournalEntry, set: { lines: cost(4000) }, when: "a cost names no project" },
    { input: PurchaseOrder, set: { decision: undefined }, when: "the order does not show which project it is for", then: says(5000, null) },
    // Going by these lines would call the project over, because they plan only 3000 USD of the 10000 USD agreed.
    { input: Budget, set: { lines: plan(["2026-02", 3000]) }, when: "the lines do not add up to the approved amount", then: says(5000, 3000) },
  ],
  changed: [
    { input: Project, set: { milestones: [{ id: "delivery", name: "Test delivery", due: "2026-02-15" }] }, then: says(5000, 3000, false, true) },
    { input: JournalEntry, set: { lines: cost(3500, "test-press") }, then: says(7000, 1000, true) },
    { input: PurchaseOrder, set: { total: 4000 }, then: says(5000, 1000) },
    { input: Budget, set: { lines: plan(["2026-01", 1000], ["2026-02", 1000], ["2026-03", 8000]) }, then: says(5000, 3000, true) },
  ],
  takenBack: [
    { input: Project, set: { status: "cancelled" }, then: { leaves: [], says: { [COST]: on(5000), [LEFT]: null, [LATE]: null } } },
    { input: JournalEntry, set: { status: "void" }, then: says(0, 8000) },
    { input: PurchaseOrder, set: { status: "cancelled" }, then: says(5000, 5000) },
    { input: Budget, set: null, then: says(5000, 3000) },
  ],
};
