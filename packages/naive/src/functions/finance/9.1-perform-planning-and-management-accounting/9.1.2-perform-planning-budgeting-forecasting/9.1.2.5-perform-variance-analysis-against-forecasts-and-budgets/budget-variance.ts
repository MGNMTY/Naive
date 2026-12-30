// Budget against what happened (9.1.2.5): how far each line of a month that is over is from its plan, which of those are
// over the limit, and where the year is expected to end. Good means more money than planned.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { byName, distinct, figuresOf, known, needs, needsIfAny, per, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { moneyForecasts } from "../../../money-forecasts.ts";
import { valuesOf } from "../../../records-of-a-run.ts";
import { booksArePosted, isMonth, isOver, limitOn, monthAfter, monthOf, monthsFrom, net, postingsOf } from "../../books.ts";

/** The limit of the budget policy this activity reads, by its id: how large a difference on one line may be. */
export const LINE_LIMIT = "budget-difference";
const NOT_CODED = "not coded";

/** The budget the business works to in the month before today, or else this month. A later one takes the place of one before it. */
const budgetOf = (budgets: readonly Budget[], today: string): Budget | undefined => {
  const base = budgets.filter((b) => b.scenario === "base").toSorted((a, b) => b.start.localeCompare(a.start) || a.id.localeCompare(b.id));
  return [monthAfter(monthOf(today), -1), monthOf(today)].flatMap((m) => base.filter((b) => b.start <= m && m <= b.end))[0];
};

/** One amount planned for an account in a month. Lines that share both are one, because the ledger cannot tell them apart. */
interface Planned { readonly account: string; readonly period: string; readonly kind: Budget["lines"][number]["kind"]; readonly amount: number }
const plannedIn = (budget: Budget): readonly Planned[] => {
  const out = new Map<string, Planned>();
  for (const { account, period, kind, amount } of budget.lines) if (account) out.set(`${period} ${account}`, { account, period, kind, amount: amount + (out.get(`${period} ${account}`)?.amount ?? 0) });
  return [...out.values()];
};

/** The forecast that belongs to the budget, or one that names no budget. The latest stands. */
const forecastFor = (f: Facts, budget: Budget): Forecast | undefined => {
  const own = moneyForecasts(f).map((x) => x.value).filter((x) => x.status === "approved" && x.scenario === budget.scenario && (x.budget === undefined || x.budget === budget.id));
  return own.toSorted((a, b) => Number(b.budget === budget.id) - Number(a.budget === budget.id) || b.period_start.localeCompare(a.period_start) || a.id.localeCompare(b.id))[0];
};

const work = (f: Facts): Worked => {
  const budget = budgetOf(valuesOf(f, Budget), f.today);
  if (!budget) return { figures: {}, notes: [] };
  const { currency } = budget, planned = plannedIn(budget), thisMonth = monthOf(f.today), over = planned.filter((l) => l.period < thisMonth);
  const all = postingsOf(f).filter((p) => p.month >= budget.start && p.month <= budget.end), postings = all.filter((p) => p.currency === currency);
  const kinds = new Map(planned.map((l) => [l.account, l.kind])), accounts = distinct(kinds.keys());
  /** What an account brought in or cost in the months asked for, above zero either way. */
  const actual = (account: string, when: (_month: string) => boolean): number => { const v = net(postings.filter((p) => p.account === account && when(p.month))); return tidy(kinds.get(account) === "revenue" ? -v : v); };

  const differences = Object.fromEntries(over.map((l) => {
    const difference = tidy(actual(l.account, (m) => m === l.period) - l.amount);
    return [`${l.period} ${l.account}`, { difference, share: per(difference, l.amount), good: l.kind === "revenue" ? difference >= 0 : difference <= 0 }];
  }));
  const blank = tidy(net(postings.filter((p) => !p.account && p.month < thisMonth)));

  const limit = limitOn(valuesOf(f, Policy), LINE_LIMIT, f.today), usable = limit === null || limit === "unclear" ? null : limit;
  const judged = usable && over.map((l) => ({ name: `${l.period} ${l.account}`, over: isOver(usable, differences[`${l.period} ${l.account}`]?.difference ?? 0, l.amount, currency) }));
  const overLimit = judged === null || judged.some((j) => j.over === null) ? null : judged.filter((j) => j.over).map((j) => j.name);

  const forecast = forecastFor(f, budget), ahead = (forecast?.lines ?? []).filter((l) => l.account !== undefined && l.amount?.currency === currency && isMonth(l.period) && l.period >= thisMonth && l.period <= budget.end);
  /** A month still to come is what is forecast for it, or what is already posted where nothing is. */
  const still = (account: string, month: string): number => { const lines = ahead.filter((l) => l.account === account && l.period === month); return lines.length ? sum(lines.map((l) => l.amount?.value ?? 0)) : actual(account, (m) => m === month); };
  const months = monthsFrom(thisMonth > budget.start ? thisMonth : budget.start, budget.end);
  const yearEnd = forecast && byName(accounts, (a) => actual(a, (m) => m < thisMonth) + sum(months.map((m) => still(a, m))));

  const unmatched = budget.lines.filter((l) => !l.account), foreign = distinct(all.filter((p) => p.currency !== currency && kinds.has(p.account)).map((p) => p.currency));
  const unread = (forecast?.lines ?? []).filter((l) => !ahead.includes(l) && !(isMonth(l.period) && l.period < thisMonth) || !kinds.has(l.account ?? ""));
  return {
    figures: {
      "The difference on each line of a month that is over, in money and as a share of plan, marked good or bad": { ...differences, ...known({ [NOT_CODED]: blank === 0 ? null : blank }) },
      "Which differences are over the limit": overLimit,
      "Where the year is expected to end on each account, from what is posted and what is forecast for the months still to come": yearEnd ?? null,
    },
    notes: [
      ...(unmatched.length ? [`${unmatched.length} budget lines name no account, so they are compared with nothing: ${listed(distinct(unmatched.map((l) => l.category)))}.`] : []),
      ...(foreign.length ? [`The budget is in ${currency}, and what is posted in ${listed(foreign)} is left out.`] : []),
      ...(limit === null ? ["No budget policy sets a limit, so every difference is shown and none is marked."] : usable && overLimit === null ? [`The limit is not in ${currency}, so no difference is marked.`] : []),
      ...(!forecast ? ["No forecast is agreed, so nothing says where the year will end."] : unread.length ? [`${unread.length} forecast lines match no account of the budget, no month or no amount in ${currency}, and are left out.`] : []),
    ],
  };
};

const says = "what is over is compared with the plan";
export const budgetVariance = {
  entry: both(
    needs(Budget, "a budget for the month that is over, with an account on its lines", (budgets, f) => budgetOf(budgets, f.today)?.lines.some((l) => l.account) ?? false),
    booksArePosted,
    needsIfAny(Policy, `the limit ${LINE_LIMIT} of the budget policy gives an amount or a share`, (policies, f) => limitOn(policies, LINE_LIMIT, f.today) !== "unclear"),
  ),
  exit: figuresOf(says, [Budget, JournalEntry, Policy, Forecast], work),
};
