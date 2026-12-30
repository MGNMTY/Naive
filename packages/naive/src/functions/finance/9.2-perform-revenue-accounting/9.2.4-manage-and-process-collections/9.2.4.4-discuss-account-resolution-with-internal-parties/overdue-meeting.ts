// The meeting on overdue accounts (9.2.4.4): which accounts are talked over and in which order, and what was said there
// that an open question should rest on. One is called a week at most, while something is overdue. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { addDays } from "../../../../../platform/clock.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { currencyOf, inEach, sumIn } from "../../money.ts";
import type { Figures } from "../../../figures-and-words.ts";
import { isOpen, type Question } from "../../../open-questions.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { saidOn, type Plan } from "../../meetings.ts";
import { billsOf, customerOf, dueOf, fileOf, isDue, lateToday, leftOn, numberOf, receiptsOf, type Bill } from "../../receivables.ts";
import { latePolicy, mostGivenUp } from "../late-policy.ts";

export const IDS = "overdue-accounts-";
/** The oldest debt first, then by currency, and the largest first within one. A bill with no due day comes after the others, for somebody there to say when it fell due. */
const inOrder = (f: Facts): readonly Bill[] => billsOf(f).filter((b) => isDue(b) && (lateToday(f, b).amount > 0 || (leftOn(f, b) > 0 && dueOf(f, b) === undefined)))
  .toSorted((a, b) => (dueOf(f, a) ?? "9999").localeCompare(dueOf(f, b) ?? "9999") || currencyOf(a).localeCompare(currencyOf(b)) || leftOn(f, b) - leftOn(f, a));
/** How the ids of the questions of 9.2.4 begin: the next step, more time, and a default. */
export const QUESTIONS = ["overdue-", "terms-", "default-"] as const;
/** The open questions of 9.2.4 about a bill. */
const openOn = (f: Facts, b: Bill): readonly Kept<DecisionRecord>[] => kept(f, DecisionRecord).filter((d) => isOpen(d) && d.value.decides?.path === fileOf(b) && QUESTIONS.some((q) => d.id.startsWith(q)));

const ours = (f: Facts): readonly Kept<Meeting>[] => kept(f, Meeting).filter((m) => m.id.startsWith(IDS)).toSorted((a, b) => b.id.localeCompare(a.id));
const closed = (f: Facts): readonly Kept<Meeting>[] => ours(f).filter((m) => m.value.status === "closed").toSorted((a, b) => (b.value.closed_at ?? "").localeCompare(a.value.closed_at ?? ""));
const today = (f: Facts): string => `${IDS}${f.today}`;
/** The day a meeting ended. */
const endOf = (m: Kept<Meeting>): string => m.value.closed_at?.slice(0, 10) ?? "";
/** The meeting to hold: the one called and not held yet, or today's when nobody met in the last week. */
export const plans = (f: Facts): readonly Plan[] => {
  const waiting = ours(f).find((m) => m.value.status === "planned"), id = waiting?.id ?? today(f), bills = inOrder(f), day = id.slice(IDS.length);
  if (!bills.length || (!waiting && closed(f).some((m) => endOf(m) > addDays(f.today, -7)))) return [];
  return [{
    id, title: `Overdue accounts, ${day}`, goal: "Agree the next step on each late account", outcome_expected: ["A next step and an owner for each account on the list"],
    items: bills.map((b) => { const about = openOn(f, b).map((d) => d.id); return { id: b.id, title: `${numberOf(b)}, ${customerOf(b)}`, ...(about.length ? { decisions: about } : {}) }; }),
  }];
};

/** What the last meeting said that each open question should rest on: all but the step agreed last, and what may be given up. */
export const heard = (f: Facts): readonly Question[] => inOrder(f).flatMap((b) => {
  const said = saidOn(closed(f)[0], b.id), most = mostGivenUp(f, currencyOf(b));
  return said.length ? openOn(f, b).map((d) => ({
    id: d.id, settled: {}, held: { must: [...said.slice(0, -1).map((n) => n.text), ...(most === null ? [] : [most])], grows: true },
    inputs: { question: d.value.question, reasons_so_far: d.value.reasons ?? [], said_in_the_meeting: said, may_give_up_without_asking: most ?? "no approved policy says", policy_limits: latePolicy(f)?.value.limits ?? [] },
  })) : [];
});

export const figures = (f: Facts): Figures => {
  const last = closed(f).find((m) => m.id !== today(f)), since = last ? receiptsOf(f).map((p) => p.value).filter((p) => (p.value_date ?? "") > endOf(last)) : [];
  return {
    "The late accounts in the order to discuss them": inOrder(f).map((b) => b.id),
    "What was paid since the last meeting": last ? inEach(since.map((p) => p.amount.currency), (c) => sumIn(c, since.map((p) => p.amount))) : null,
  };
};
