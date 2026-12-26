// 3.4.3.6: the quarter money is asked for, what the budget in force spends a month, which orders stand, and whether
// a request on record still says so.
//
// No field of a budget says that a category is for selling, so the worker says it, by naming the category. Code holds the
// words to the budget: a category it has, each amount as it has it, and nothing that a budget plans for the quarter already.
// Once a request names a category, code follows that one by itself. While a request names no amount, the worker reads the
// budget again at each run, because only a reader can tell that a line for selling has come in.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { nextId, under } from "../../../records-under-one-name.ts";
import { all } from "../../../what-a-run-reads.ts";
import { names, says } from "../../../what-a-text-says.ts";
import { moneyIn } from "../../money-in-a-text.ts";
import { firstOf, sameSet } from "../../what-is-wrong-with-a-draft.ts";

export const LINE = "wants-budget-selling-";
/** The words a request uses for an amount nobody can name, and for a quarter with no sale before it. */
export const NO_AMOUNT = "No amount is named", NO_ORDER = "No order of the last three months stands";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
/** The quarter after a day: its id, its months and its name in words. */
export const nextQuarter = (today: string): { readonly id: string; readonly months: readonly string[]; readonly words: string } => {
  const month = Number(today.slice(5, 7)), last = month > 9, year = Number(today.slice(0, 4)) + (last ? 1 : 0), first = last ? 0 : Math.ceil(month / 3) * 3;
  return { id: `${year}-q${first / 3 + 1}`, months: [1, 2, 3].map((n) => `${year}-${String(first + n).padStart(2, "0")}`), words: `${MONTHS[first]} to ${MONTHS[first + 2]} ${year}` };
};

/** The budget selling is read from: the base one in force this month, or else another in force, whose amounts are not used. */
const budgetInForce = (f: Facts): Budget | undefined => {
  const month = f.today.slice(0, 7), now = all(f, Budget).filter((b) => b.start <= month && month <= b.end).toSorted((a, b) => (a.start < b.start ? 1 : -1));
  return now.find((b) => b.scenario === "base") ?? now[0];
};
/** What a base budget in force plans to spend each month, by category: its amounts in the last three months before the quarter. */
const spending = (f: Facts): ReadonlyMap<string, readonly number[]> => {
  const b = budgetInForce(f), first = nextQuarter(f.today).months[0] ?? "", by = new Map<string, readonly number[]>();
  if (b?.scenario !== "base") return by;
  const spend = b.lines.filter((l) => l.kind === "spend");
  for (const category of new Set(spend.map((l) => l.category))) {
    const all = spend.filter((l) => l.category === category).toSorted((x, y) => (x.period < y.period ? -1 : 1)), before = all.filter((l) => l.period < first);
    by.set(category, [...new Set((before.length ? before : all).slice(-3).map((l) => l.amount))]);
  }
  return by;
};
/** The categories a base budget plans spending for in the quarter already. */
const plannedAlready = (f: Facts): ReadonlySet<string> => {
  const months = nextQuarter(f.today).months;
  return new Set(all(f, Budget).filter((b) => b.scenario === "base").flatMap((b) => b.lines.filter((l) => l.kind === "spend" && months.includes(l.period)).map((l) => l.category)));
};
/** Whether any base budget plans spending in the quarter, so that the money for selling may be in it. */
export const quarterIsPlanned = (f: Facts): boolean => plannedAlready(f).size > 0;

/** The day three months before another, or the last day of that month when it is shorter. */
const threeMonthsBefore = (day: string): string => {
  const d = new Date(`${day}T00:00:00Z`), date = d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 3);
  d.setUTCDate(Math.min(date, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d.toISOString().slice(0, 10);
};
/** The orders of the last three months that stand. A draft was never placed. */
const sales = (f: Facts): readonly SalesOrder[] => all(f, SalesOrder).filter((o) => (o.status ?? "draft") !== "draft" && o.status !== "void" && o.issue_date >= threeMonthsBefore(f.today) && o.issue_date <= f.today);
export const basisOf = (f: Facts): string[] => { const b = budgetInForce(f); return [...(b ? [`${Budget.id}/${b.id}`] : []), ...sales(f).map((o) => `${SalesOrder.id}/${o.id}`)]; };

/** All the worker is shown. */
export const lineInputs = (f: Facts): Readonly<Record<string, unknown>> => {
  const b = budgetInForce(f), planned = plannedAlready(f);
  return {
    quarter: nextQuarter(f.today).words,
    budget: b ? { id: b.id, currency: b.currency, scenario: b.scenario } : null,
    spending: [...spending(f)].map(([category, a_month]) => ({ category, a_month, planned_for_the_quarter: planned.has(category), lines: b?.lines.filter((l) => l.category === category && l.kind === "spend").map((l) => ({ period: l.period, amount: l.amount, source: l.source })) })),
    orders_stand: sales(f).length > 0,
  };
};

const categoriesIn = (about: string, f: Facts): readonly string[] => [...spending(f).keys()].filter((c) => names(about, c));
/** What is wrong with the amounts a request names, by the budget as it is now, or null. */
const amountProblem = (about: string, f: Facts): string | null => {
  const b = budgetInForce(f), by = spending(f), named = categoriesIn(about, f);
  if (says(about, NO_AMOUNT)) return moneyIn(about).length ? "it names an amount and says that it names none" : null;
  if (!named.length) return `it names no spending category of a base budget in force, and does not say "${NO_AMOUNT}"`;
  const amounts = named.flatMap((c) => by.get(c) ?? []), said = moneyIn(about);
  return firstOf([
    ...amounts.map((n) => !said.some((m) => m.currency === b?.currency && m.amount === n) && `it does not name ${b?.currency} ${n}`),
    ...said.map((m) => !(m.currency === b?.currency && amounts.includes(m.amount)) && `${m.currency} ${m.amount} is no amount of ${named.join(" and ")} in the budget ${b?.id}`),
  ]);
};
/** Whether every category a request names is in a base budget for the quarter by now, so that nothing more is asked. */
const isPlanned = (about: string, f: Facts): boolean => { const named = categoriesIn(about, f), planned = plannedAlready(f); return named.length > 0 && named.every((c) => planned.has(c)); };

/** What is wrong with a draft of what is asked for, or null. */
export const draftProblem = (about: string, f: Facts, mustNameAnAmount: boolean): string | null => {
  const b = budgetInForce(f), planned = categoriesIn(about, f).filter((c) => plannedAlready(f).has(c)), stand = sales(f).length > 0;
  return firstOf([
    !says(about, nextQuarter(f.today).words) && `it does not name the quarter, ${nextQuarter(f.today).words}`,
    b !== undefined && !names(about, b.id) && `it does not name the budget ${b.id}`,
    amountProblem(about, f),
    mustNameAnAmount && says(about, NO_AMOUNT) && "Finance has answered a request that named no amount, so another has to name one, and with none to name the answer is an empty array",
    planned.length > 0 && `the budget plans ${planned.join(" and ")} for the quarter already`,
    stand === says(about, NO_ORDER) && (stand ? `it says "${NO_ORDER}", and one does` : `it does not say "${NO_ORDER}"`),
  ]);
};

/** The requests for the quarter so far, first to last, and the id of the next, or null when it has to wait for another day. */
const base = (f: Facts): string => `${LINE}${nextQuarter(f.today).id}`;
export const requestsSoFar = (f: Facts): readonly Request[] => under(all(f, Request), base(f));
export const nextRequest = (f: Facts): string | null => nextId(requestsSoFar(f), base(f), f.today);

/** What is to be done about the last request: raise one, bring the open one up to date, let the worker read the budget again, or nothing. */
export type Owed = "raise" | "redraw" | "read-again" | "raise-if-named" | null;
export const owed = (f: Facts): Owed => {
  const last = requestsSoFar(f).at(-1);
  if (!last) return "raise";
  const open = last.status === "requested", { about } = last;
  if (isPlanned(about, f)) return null;
  // The amount is what an answered request is held to. Other orders alone raise none.
  if (says(about, NO_AMOUNT) && spending(f).size > 0) return !open ? "raise-if-named" : sameBasis(last, f) ? "read-again" : "redraw";
  if (says(about, NO_AMOUNT)) return open && !sameBasis(last, f) ? "redraw" : null;
  const moved = amountProblem(about, f) !== null;
  return open ? (moved || !sameBasis(last, f) ? "redraw" : null) : moved && spending(f).size > 0 ? "raise-if-named" : null;
};
const sameBasis = (r: Request, f: Facts): boolean => sameSet(basisOf(f), r.basis ?? []);
