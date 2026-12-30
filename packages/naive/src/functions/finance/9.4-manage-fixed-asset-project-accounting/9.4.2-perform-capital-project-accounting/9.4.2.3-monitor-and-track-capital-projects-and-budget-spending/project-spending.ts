// 9.4.2.3: what each running project has cost, what is left of its money after open orders, and whether it is late or over its plan. Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { listed, rounded, sum, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { booked, currenciesIn, debitOf, lastMonth, linesOfAll, type Line } from "../../../the-books.ts";
import { isCosted, projectsIn, setAside, type Costed, type Plan } from "../../project-money.ts";

const linesOn = (f: Facts, p: Plan): readonly Line[] => linesOfAll(booked(f)).filter((l) => l.project === p.id);
/** The currencies booked on a project that its budget is not in. Two currencies are never added. */
const otherCurrencies = (f: Facts, p: Costed): readonly string[] => currenciesIn(linesOn(f, p)).filter((c) => c !== p.value.budget.currency);
/** What is booked on a project, or null while some of it is in another currency. Money given back counts against what was spent. */
const spentOn = (f: Facts, p: Costed): number | null => otherCurrencies(f, p).length ? null : sum(linesOn(f, p).map(debitOf));
/** An order that is agreed and not delivered yet. What it will cost is promised and not booked. */
const openOrders = (f: Facts): readonly Kept<PurchaseOrder>[] => kept(f, PurchaseOrder).filter((o) => o.value.status === "approved" || o.value.status === "sent" || o.value.status === "confirmed");
/** The open orders that do not say what they are for, so nobody can tell which project's money they use. */
const unplaced = (f: Facts): readonly string[] => openOrders(f).filter((o) => !o.value.decision).map((o) => o.id);
const totalOf = (o: PurchaseOrder): number => o.total ?? sum(o.lines.map((l) => l.quantity * l.unit_price));
const promised = (f: Facts, p: Costed): number | null => {
  const orders = openOrders(f).filter((o) => p.value.decision !== undefined && o.value.decision === p.value.decision);
  return orders.some((o) => o.value.currency !== p.value.budget.currency) ? null : sum(orders.map((o) => totalOf(o.value)));
};
/** What the budget meant to have spent by the end of last month. Lines that do not add up to what was agreed say nothing, and then the whole amount is the plan. */
const plannedByNow = (f: Facts, p: Costed): number => {
  const lines = setAside(f, p), agreed = p.value.budget.value;
  return sum(lines.map((l) => l.amount)) === agreed ? sum(lines.filter((l) => l.period <= lastMonth(f.today)).map((l) => l.amount)) : agreed;
};

const running = (f: Facts): readonly Costed[] => projectsIn(f, "active", "on-hold").filter(isCosted);
const shown = (f: Facts): readonly Costed[] => projectsIn(f, "active", "on-hold", "cancelled").filter(isCosted);
const missingForSpending = (f: Facts): readonly string[] => [
  ...projectsIn(f, "active", "on-hold", "cancelled").filter((p) => !isCosted(p)).map((p) => `the amount agreed for project ${p.id}`),
  ...(kept(f, JournalEntry).some((e) => e.value.lines.some((l) => l.project)) ? [] : ["a journal-entry that says which project a cost is for"]),
];
export const projectsToFollow = goodEnough({
  says: "a project says what was agreed for it, and the booked costs name their project", needs: [Project, JournalEntry], lacking: missingForSpending,
  opens: (f) => shown(f).length > 0 && kept(f, JournalEntry).some((e) => e.value.lines.some((l) => l.project)),
});
export const projectSpending = (f: Facts): Figures => {
  const each = (projects: readonly Costed[], figure: (_p: Costed) => unknown) => projects.length ? Object.fromEntries(projects.map((p) => [p.id, figure(p)])) : null;
  return {
    "What the project has cost so far": each(shown(f), (p) => spentOn(f, p)),
    "What is left after spending and open orders": unplaced(f).length ? null : each(running(f), (p) => { const orders = promised(f, p), spent = spentOn(f, p); return orders === null || spent === null ? null : rounded(p.value.budget.value - spent - orders); }),
    "Whether the project is late, and whether it has spent more than was planned by now": each(running(f), (p) => { const spent = spentOn(f, p); return { late: (p.value.milestones ?? []).some((m) => !m.met && m.due < f.today), over: spent === null ? null : spent > plannedByNow(f, p) }; }),
  };
};
/** What a reader has to know about the figures: what is left out, and why. */
export const besideTheSpending = (f: Facts): readonly string[] => [...missingForSpending(f), ...shown(f).filter((p) => otherCurrencies(f, p).length).map((p) => `what ${p.id} has cost is not said, because some of it is booked in ${listed(otherCurrencies(f, p))} and its budget is in ${p.value.budget.currency}`), ...(unplaced(f).length ? [`what is left is not said, because ${listed(unplaced(f))} does not say which decision it is for`] : [])];
/** Everything the figures are worked out from. */
export const SPENDING_READS = [Project, JournalEntry, PurchaseOrder, Budget] as const;
